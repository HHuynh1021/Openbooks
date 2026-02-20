import ulid

def custom_id(length=255):
    uid = ulid.new()
    uid = uid.str.replace('-', '')
    return uid[:length]