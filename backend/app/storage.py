"""Optional private S3-compatible photo storage; database bytes are the local default."""

import os
from functools import lru_cache


def bucket():
    return os.getenv("JX_S3_BUCKET", "")


@lru_cache
def client():
    import boto3

    return boto3.client("s3", endpoint_url=os.getenv("JX_S3_ENDPOINT") or None)


def put(key, data):
    client().put_object(Bucket=bucket(), Key=key, Body=data, ContentType="image/jpeg")


def read(key):
    stream = client().get_object(Bucket=bucket(), Key=key)["Body"]
    try:
        return stream.read()
    finally:
        stream.close()
