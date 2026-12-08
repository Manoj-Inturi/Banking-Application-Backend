const mongoose = require("mongoose");

const ledgerSchema = new mongoose.Schema(
    {
        account: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: [true, "Ledger must be associated with an account"],
            index: true,
            immutable: true
        },
        amount: {
            type: Number,
            required: [true, "Amount is required for creating a ledger entry"],
            min: [0.01, "Ledger amount must be a positive number"],
            immutable: true
        },
        transaction: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Transaction",
            required: [true, "Ledger must be associated with a transaction"],
            immutable: true,
            index: true
        },
        type: {
            type: String,
            enum: {
                values: ["CREDIT", "DEBIT"],
                message: "Ledger type must be either CREDIT or DEBIT"
            },
            required: [true, "Ledger type is required for creating a ledger entry"],
            immutable: true
        }
    },
    {
        timestamps: true
    }
);

function preventLedgerModification() {
    throw new Error("Ledger entries are immutable and cannot be modified or deleted");
}

ledgerSchema.pre("findOneAndUpdate", preventLedgerModification);
ledgerSchema.pre("findOneAndDelete", preventLedgerModification);
ledgerSchema.pre("findOneAndReplace", preventLedgerModification);
ledgerSchema.pre("updateOne", preventLedgerModification);
ledgerSchema.pre("updateMany", preventLedgerModification);
ledgerSchema.pre("replaceOne", preventLedgerModification);
ledgerSchema.pre("deleteOne", preventLedgerModification);
ledgerSchema.pre("deleteMany", preventLedgerModification);
ledgerSchema.pre("remove", preventLedgerModification);

const ledgerModel = mongoose.model("Ledger", ledgerSchema);
module.exports = ledgerModel;