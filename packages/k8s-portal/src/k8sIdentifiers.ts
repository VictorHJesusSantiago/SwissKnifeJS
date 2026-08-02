
const DNS_LABEL = /^[a-z0-9]([-a-z0-9]*[a-z0-9])?$/;
const DNS_LABEL_MAX = 63;

const LABEL_VALUE = /^[A-Za-z0-9]([-A-Za-z0-9_.]*[A-Za-z0-9])?$/;
const LABEL_VALUE_MAX = 63;

const LABEL_KEY_NAME = /^[A-Za-z0-9]([-A-Za-z0-9_.]*[A-Za-z0-9])?$/;
const LABEL_KEY_PREFIX = /^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$/;
const LABEL_KEY_PREFIX_MAX = 253;

const QUANTITY = /^[0-9]+(\.[0-9]+)?([eE][-+]?[0-9]+)?(m|k|M|G|T|P|E|Ki|Mi|Gi|Ti|Pi|Ei)?$/;
const QUANTITY_MAX = 32;

function reject(field: string, value: unknown): never {
  throw new Error(`Valor inválido para ${field}: ${JSON.stringify(String(value)).slice(0, 80)}`);
}

export function assertDnsLabel(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0 || value.length > DNS_LABEL_MAX || !DNS_LABEL.test(value)) {
    reject(field, value);
  }
  return value;
}

export function assertLabelValue(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0 || value.length > LABEL_VALUE_MAX || !LABEL_VALUE.test(value)) {
    reject(field, value);
  }
  return value;
}

export function assertLabelKey(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) reject(field, value);
  const slashIndex = value.indexOf("/");
  if (slashIndex === -1) {
    if (value.length > LABEL_VALUE_MAX || !LABEL_KEY_NAME.test(value)) reject(field, value);
    return value;
  }
  const prefix = value.slice(0, slashIndex);
  const name = value.slice(slashIndex + 1);
  if (!prefix || prefix.length > LABEL_KEY_PREFIX_MAX || !LABEL_KEY_PREFIX.test(prefix)) reject(field, value);
  if (!name || name.length > LABEL_VALUE_MAX || !LABEL_KEY_NAME.test(name)) reject(field, value);
  return value;
}

export function assertQuantity(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0 || value.length > QUANTITY_MAX || !QUANTITY.test(value)) {
    reject(field, value);
  }
  return value;
}
