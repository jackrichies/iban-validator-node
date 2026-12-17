# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/jackrichies/iban-validator-node/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/jackrichies/iban-validator-node/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Entry for the [make.fun bounty](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9):
one short Node program, `main.ts`, that reads candidate IBANs from
`/input/<id>.in` and writes one `CC VALID` / `CC INVALID` answer per
line to `/output/<id>.out`.

How it stays fast and correct:

- The whole file is scanned once as raw bytes — no string is built for
  any line, and the only allocation is the output buffer.
- Two 256-byte tables map each byte to its mod-97 value and decimal
  shift (10 for digits, 3 for letters since 100 mod 97 = 3), so the
  checksum folds in one multiply-add per character.
- The first four characters are packed into two integers while the
  body folds into the remainder; the head folds in last, which is
  exactly the ISO 13616 rearrangement.
- Spaces are skipped anywhere, case is folded by table, and any byte
  outside A-Z/a-z/0-9 marks the line invalid while the country code
  still comes from the first two letters, or `XX` when there are none.
