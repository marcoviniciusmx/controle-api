import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { env } from '../src/config/env.js';
import { lerIp } from '../src/lib/ip.js';

const original = { ...env };
const requisicao = (headers) => ({ headers, socket: { remoteAddress: '10.0.0.1' } });

describe('lerIp', () => {
  afterEach(() => Object.assign(env, original));

  it('no Render, usa o IP informado pela Cloudflare', () => {
    Object.assign(env, { render: true, producao: true });
    const req = requisicao({ 'cf-connecting-ip': '1.1.1.1', 'x-forwarded-for': '9.9.9.9, 1.1.1.1, 10.2.0.3' });
    assert.equal(lerIp(req), '1.1.1.1');
  });

  it('com um único proxy, ignora IPs forjados no início da lista', () => {
    Object.assign(env, { render: false, producao: true });
    const req = requisicao({ 'cf-connecting-ip': '9.9.9.9', 'x-forwarded-for': '9.9.9.9, 2.2.2.2' });
    assert.equal(lerIp(req), '2.2.2.2');
  });

  it('em desenvolvimento, usa o IP da conexão', () => {
    Object.assign(env, { render: false, producao: false });
    assert.equal(lerIp(requisicao({ 'x-forwarded-for': '9.9.9.9' })), '10.0.0.1');
  });
});
