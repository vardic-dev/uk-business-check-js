import { createHmac } from 'node:crypto';

/** A fake fetch that records every call and answers from a queue of responses. */
export function mockFetch(...responses) {
  const calls = [];
  const queue = [...responses];
  const fn = async (url, init = {}) => {
    calls.push({ url, method: init.method, headers: init.headers ?? {}, body: init.body, signal: init.signal });
    const r = queue.length > 1 ? queue.shift() : queue[0];
    if (r instanceof Error) throw r;
    const status = r.status ?? 200;
    return {
      status,
      ok: status >= 200 && status < 300,
      json: async () => {
        if (r.invalidJson) throw new SyntaxError('Unexpected token');
        return r.body ?? {};
      },
    };
  };
  fn.calls = calls;
  return fn;
}

/** Build a vardic-signature header the way the service does. */
export function sign(rawBody, secret, t = Math.floor(Date.now() / 1000)) {
  const v1 = createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex');
  return `t=${t},v1=${v1}`;
}
