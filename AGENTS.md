# Architecture rules
- Postpone receipts atomically by moving the existing transaction to its effective month and saving an immutable snapshot in a separate history table; this keeps existing financial queries counting each installment exactly once.
- Only the Receitas page merges historical snapshots into its display; exclude these snapshots from totals and mutations so other financial modules retain their existing calculations.
- Require Cloud Auth for every financial table and the receipt-postponement function; keep public sign-up disabled so only owner-provisioned accounts can access the shared records.
