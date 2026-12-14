"""Single-class NEOD photo detector used by the Expo Go camera workflow."""

from functools import lru_cache
from pathlib import Path
from threading import Lock

from fastapi import HTTPException
from PIL import Image

MODELS = Path(__file__).resolve().parents[1] / "models"
LOCK = Lock()
SIZE = 416


@lru_cache(maxsize=1)
def load():
    try:
        import numpy as np
        from ai_edge_litert.interpreter import Interpreter
    except (ImportError, OSError) as exc:
        raise HTTPException(503, "Install requirements-detector.txt in the API environment.") from exc
    try:
        labels = (MODELS / "neod_labels.txt").read_text(encoding="utf-8-sig").splitlines()
        label = next(line.strip() for line in labels if line.strip())
        engine = Interpreter(model_path=str(MODELS / "neod_pothole.tflite"), num_threads=4)
        engine.allocate_tensors()
        inp, = engine.get_input_details()
        out, = engine.get_output_details()
        shape = tuple(inp["shape"])
        if (shape not in ((1, SIZE, SIZE, 3), (1, 3, SIZE, SIZE)) or inp["dtype"] != np.float32
                or out["dtype"] != np.float32 or len(out["shape"]) != 3
                or out["shape"][0] != 1 or out["shape"][2] != 6):
            raise ValueError("Unexpected NEOD tensor layout")
        return engine, inp["index"], out["index"], label, shape[1] == 3
    except (OSError, RuntimeError, ValueError, StopIteration) as exc:
        raise HTTPException(503, "Check neod_pothole.tflite and neod_labels.txt in backend/models. Expected a float32 single-class NEOD model.") from exc


def predict(image):
    # LiteRT interpreters cannot be invoked concurrently on the same buffers.
    with LOCK:
        engine, input_index, output_index, label, channels_first = load()
        import numpy as np

        scale = SIZE / max(image.size)
        w, h = (max(1, int(dim * scale + 0.5)) for dim in image.size)
        canvas = Image.new("RGB", (SIZE, SIZE), (114, 114, 114))
        canvas.paste(image.resize((w, h), Image.Resampling.BILINEAR), ((SIZE-w)//2, (SIZE-h)//2))
        pixels = np.asarray(canvas, dtype=np.float32) / 255.0
        if channels_first:
            pixels = pixels.transpose(2, 0, 1)
        engine.set_tensor(input_index, np.ascontiguousarray(pixels[None]))
        engine.invoke()
        rows = engine.get_tensor(output_index)[0]

    scores = rows[:, 4] * rows[:, 5]
    candidates = np.flatnonzero(scores > 0.25)
    order = candidates[np.argsort(-scores[candidates], kind="stable")]
    low = rows[:, :2] - rows[:, 2:4] / 2
    high = rows[:, :2] + rows[:, 2:4] / 2
    area = np.prod(high - low, axis=1)
    keep = []
    while order.size:
        first = order[0]
        keep.append(first)
        others = order[1:]
        overlap = np.maximum(0, np.minimum(high[first], high[others]) - np.maximum(low[first], low[others]))
        intersection = np.prod(overlap, axis=1)
        iou = intersection / (area[first] + area[others] - intersection + 1e-9)
        order = others[iou < 0.45]
    return {"label": label if keep else None, "count": len(keep)}
