# FHEVM Hub

## Overview
A **Generator Hub** for Fully Homomorphic Encryption (FHE) examples using `fhevm`. 
Instead of a single project, this tool **generates standalone, ready-to-use repositories** for various FHE use cases.

Each generated project is completely independent, containing its own:
- `contracts/` (Specific example contract)
- `test/` (Specific test file)
- `hardhat.config.ts`, `package.json`, `tsconfig.json` (Full configuration)

---

## 🚀 Setup

1. **Clone or Download** this Hub.
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Generate Examples** (see commands below).

---

## 🛠 Usage Commands

### Generate EVERYTHING (16 Repos)
Creates all 16 standalone example repositories at once.
```bash
npx ts-node scripts/create-fhevm-category.ts --all ./output
```

### Generate by Category
Creates a folder with all examples for that specific category.
```bash
npx ts-node scripts/create-fhevm-category.ts basic ./output/basic
npx ts-node scripts/create-fhevm-category.ts encryption ./output/encryption
npx ts-node scripts/create-fhevm-category.ts decryption ./output/decryption
npx ts-node scripts/create-fhevm-category.ts advanced ./output/advanced
npx ts-node scripts/create-fhevm-category.ts bonus ./output/bonus
npx ts-node scripts/create-fhevm-category.ts oz ./output/oz
```

### Generate Single Example
Creates just one standalone repository for a specific example.
```bash
npx ts-node scripts/create-fhevm-example.ts fhe-counter ./my-counter-repo
```
*(Replace `fhe-counter` with any example name: `blind-auction`, `confidential-voting`, etc.)*

### Generate Documentation
Generates markdown documentation for all examples in `docs/`.
```bash
npx ts-node scripts/generate-docs.ts --all
```

---

## 📂 Example Categories

| Category | Examples | Description |
|----------|----------|-------------|
| **Basic** | `fhe-counter`, `fhe-arithmetic`, `fhe-equality` | Intro to FHE types and math |
| **Encryption** | `encrypt-single-value`, `encrypt-multi-value` | How to encrypt data off-chain |
| **Decryption** | `user-decrypt-single`, `user-decrypt-multi`, `public-decrypt-single`, `public-decrypt-multi` | Re-encryption and public reveals |
| **Advanced** | `access-control`, `input-proofs`, `blind-auction` | Complex logic and proofs |
| **Bonus** | `confidential-voting`, `rock-paper-scissors` | Fun dApps |
| **OpenZeppelin** | `erc20-wrapper`, `vesting-wallet` | Confidential Standard Contracts |

---

## ✅ Verifying a Generated Repo
After generating a repo (e.g., `output/basic/fhevm-example-fhe-counter`), you can verify it works independently:

```bash
cd output/basic/fhevm-example-fhe-counter
npm install
npx hardhat compile
npx hardhat test
```
*(Note: FHE operations require a devnet connection; local Hardhat tests verify deployment and structure.)*
