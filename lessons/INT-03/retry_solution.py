"""One answer to the sender exercise. The caller supplies send and wait."""


def send_with_retry(send, wait):
    for delay in (1, 2):
        try:
            return send()
        except TimeoutError:
            wait(delay)
    # No more attempts. Let the caller see any error from the last send.
    return send()
