# Policy model

A LicenseLens policy has five knobs:

- `allow`: license ids that pass cleanly.
- `warn`: license ids that should be reviewed but do not fail by default.
- `deny`: license ids that fail `licenselens check`.
- `missing`: outcome for packages with no license metadata.
- `unknown`: outcome for unrecognized expressions.

`missing` and `unknown` can be `allow`, `warn`, or `deny`. Conservative projects should set `unknown` to `deny`.

Expressions with multiple ids are handled conservatively:

- Any denied id means `deny`.
- Otherwise any warned id means `warn`.
- All ids must be in `allow` to pass cleanly.
