# Form recipes for `safari fill`

One JSON file per page. Fill with:

    ~/.dsh/bin/safari fill --file ~/.dsh/forms/<page>.json --match <url-substring>

Recipe shape:

    {
      "fields": [
        {"find": {"label": "App Name"},        "value": "King Ezana"},
        {"find": {"selector": "#email"},       "value": "a@b.com"},
        {"find": {"placeholder": "Search"},    "value": "salsa", "enter": true},
        {"find": {"aria": "Country"},          "value": "United States", "kind": "select"},
        {"find": {"label": "I agree"},         "checked": true}
      ],
      "submit": {"text": "Save"}
    }

Rules that matter:

- `find` accepts exactly one of: `selector`, `label`, `aria`, `placeholder`, `text`, `name`.
  `label` matches `<label for=...>` text, wrapping labels, and visible text near the field.
- Values go through the page's native value setter and fire `input` + `change`, so
  React / Vue / Angular forms register them.
- Nothing is submitted unless `"submit"` is present. Omit it for review-only filling.
- `"enter": true` presses Enter and submits the enclosing form.
- Always pass `--match` so the wrong tab is never touched.
- Add `--dry-run` to check the fields are findable without typing anything.

Known-good: `example-test-form.json` (verified 2026-10-04, label + placeholder + select + checkbox + submit).
