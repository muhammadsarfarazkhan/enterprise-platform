# Payment Abstraction

Payments are handled through a provider interface.

```ts
interface PaymentProvider {
  name: string;
  charge(input: ChargeInput): Promise<ChargeResult>;
  refund(input: RefundInput): Promise<RefundResult>;
}
```

Current providers:

- LocalProvider
- StripeProvider stub

Future providers can be added without changing controller logic.
