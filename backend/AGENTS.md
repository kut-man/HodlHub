# Backend Conventions

The backend uses the same vocabulary as the [frontend](../frontend/AGENTS.md), so a concept has one name in the whole repository. How the two talk to each other is in [API Conventions](../AGENTS.md).

## Structure

```text
com.example.hodlhub
├── controller/     One per resource, named after its endpoint: HTTP in, HTTP out
├── service/        Business logic and calls to other systems
├── repository/     Spring Data interfaces
├── model/          JPA entities and calculated models
├── dto/request/    Request bodies, named <Resource>Input
├── dto/response/   Response bodies, named <Resource>Response
├── security/       Login handlers and the logged-in user
├── config/         Spring configuration
└── util/           API envelope, exceptions, validators
```

## Naming

| Say                          | Not                               |
| ---------------------------- | --------------------------------- |
| `User`                       | `Holder`, `Profile`               |
| `Holding`                    | `Asset`                           |
| `History`                    | `Chart`                           |
| `create`, `update`, `delete` | `save` or `add`, `edit`, `remove` |

- The database still says `Holder` and `holder_id`. Only `@Table` and `@JoinColumn` may use those names.
- The API still says `/chart` in its history URL, and user-facing messages may use other words.
- Models that belong to a resource start with its name: `PortfolioHolding`, `PortfolioStatistics`.

## Code

- DTOs are records. A response has a static `from(entity)` method. Never return an entity from a controller.
- A record prints all its fields, and Spring logs request bodies at debug level. A record with a secret overrides `toString()` to leave it out.
- Lombok writes the boilerplate, with four annotations only: `@Getter` and `@Setter` on models, `@RequiredArgsConstructor` on classes whose constructor only stores its parameters, and `@Slf4j` on classes that log. Never `@Data` or `@ToString`: they print secrets and loop forever on entities that point at each other.
- Dependencies come in through the constructor, into `final` fields. Write the constructor by hand only when a parameter needs `@Value`.
- Log with `@Slf4j`. Never `System.out` or `printStackTrace`. Pass the exception as the last argument, and never log passwords, codes or tokens.
- Amounts and prices that people enter are `BigDecimal`. Live market prices, and values calculated from them, are `double`.
- No wildcard imports. Spotless formats everything with google-java-format.

## Transactions

One rule: **a transaction is a list of coins that went up or down, each with its value in USD.**

| What happened                      | Entries                           |
| ---------------------------------- | --------------------------------- |
| 100 USDT for ETH                   | ETH up, USDT down, the same value |
| ETH for BTC                        | BTC up, ETH down, the same value  |
| ETH for US dollars                 | ETH up                            |
| A reward, or a profit from futures | The coin up, value 0              |
| A loss from futures                | The coin down, value 0            |

- No coin is special. USDT is a coin with a price, like BTC.
- US dollars have no entry, because everything is measured in them.
- The first entry is the coin that was bought or sold. The others are what it was traded with, and fees in other coins.
- What a portfolio holds is the sum of all changes. Its profit is what the coins are worth, plus the values that came back, minus the values that were paid.

## Prices

- All prices are in USD. Binance prices coins in USDT, so `BinanceApiClient` multiplies them by the price of USDT. Binance has that price only since November 2025. Before, a USDT counts as a dollar.
- Only `BinanceApiClient` talks to Binance and knows its names, such as `BTCUSDT`. Everything else uses our tickers.
- Get current prices and changes from `CoinPriceService`. It asks Binance at most every 30 seconds, for all users together.
- A coin that Binance stopped trading keeps its last price. Only a coin that Binance doesn't know at all has no price, and is left out of totals, tables and charts.
- If Binance fails, let `PricesUnavailableException` through. It becomes a 503 with a message. Never answer with 0 or an empty list, because it looks as if the user's coins are gone.
- Where the rest is useful without prices, leave only the price out: the list of coins, and the total in the list of portfolios.
- After a failure the client pauses, for as long as Binance asks. Binance bans servers that don't.

## Tests

- Test our own rules: security, validation, calculations and queries. Don't test that a controller returns what a mock was told to return.
- Controller tests use `@WebMvcTest`, extend `ControllerTest` and mock only the services, so requests pass through the real security config. Use `loggedIn()` for a logged-in user.
- Test names are `method_Situation_Result`.
- `HodlHubApplicationTests` starts the whole application and needs a running Postgres.

## Checks

```bash
./mvnw spotless:apply && ./mvnw verify
```

`verify` runs the tests and the format check, as CI does. Never set `spring.sql.init.mode=always` on a database you want to keep: `schema.sql` starts by dropping the schema.
