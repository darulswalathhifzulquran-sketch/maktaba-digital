import re

def byte_range(header, size):
    """Parse one RFC byte range without allowing unbounded invalid seeks."""
    if not header:
        return None
    match = re.fullmatch(r"bytes=(\d*)-(\d*)", header)
    if not match or size<=0:
        raise ValueError("Invalid range")
    first,last=match.groups()
    if not first:
        if not last or int(last)<=0:
            raise ValueError("Invalid suffix")
        return max(0,size-int(last)),size-1
    start=int(first)
    end=min(int(last),size-1) if last else size-1
    if start>=size or start>end:
        raise ValueError("Unsatisfiable range")
    return start,end
