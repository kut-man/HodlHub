# API Conventions

How the frontend and the backend talk to each other. The rules for the code on each side are in [frontend/AGENTS.md](./frontend/AGENTS.md) and [backend/AGENTS.md](./backend/AGENTS.md).

A change to a request or response changes both sides in the same pull request: the record in `dto/` and the type in the feature's `types.ts`.

## Numbers

Ask: **did a person enter this number?**

| Number | Backend | JSON | Frontend |
| --- | --- | --- | --- |
| Entered by a person: the quantity and price of a transaction | `BigDecimal` | text: `"0.0000005"` | `string` |
| Live price, or calculated for display: totals, profit, percentages | `double` | number: `95000.5` | `number` |
| IDs and counts | `int` | number: `1` | `number` |

JavaScript numbers hold only about 16 digits, and turn tiny ones into `5e-7`. An entered number must come back exactly as it was saved, or an edit changes it without the user noticing.

- The backend writes every `BigDecimal` as plain text, in `ExactNumberSerializer`. Don't convert it to `double` in a response.
- The frontend puts the text into a form field, and sends it back, unchanged. Use `Number()` only to show, sort or add up values, and never send the result back.
- The backend has the last word on what is valid. A form repeats its limits only to answer sooner.

## Dates

A moment is ISO 8601 text with an offset: `"2026-01-10T15:45:00Z"`. Without the offset, the browser reads it as the user's own time.

- **Backend:** `Instant`, or `OffsetDateTime` for the date of a transaction. Never `LocalDateTime`, which doesn't say what time zone it means. The one exception is `EmailVerification`: its database columns have no time zone, and only the backend reads them.
- **Backend:** never use the time zone of the server, such as `ZoneId.systemDefault()`.
- **Frontend:** send `date.toISOString()`. `Date.toString()` contains words in the language of the browser.
- **Frontend:** only here does a moment become a time in the user's time zone, when it is shown or picked.

## Responses

Every controller answers with `ApiResponse`:

- **Success:** the result is in `data`. `apiRequest` returns only that.
- **Error:** the status is 4xx or 5xx. `errors[].message` has the invalid fields, `message` has everything else. `apiRequest` throws the first one it finds, and the form shows it, so write messages for users.
- Fields that are `null` are left out.
