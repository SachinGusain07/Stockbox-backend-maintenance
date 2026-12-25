import mongoose from "mongoose";

const money = {
  type: Number, min: 0, max: 999999999,
  validate: { validator: n => n == null || Number(n.toFixed(2)) === n,
    message: "Use at most two decimal places." }
};

const schema = new mongoose.Schema({
  name: { type: String, trim: true, required: true, maxlength: 80 },
  offer: { type: String, trim: true, maxlength: 100, default: "" },
  accent: { type: String, enum: ["blue", "lime", "mint", "peach", "violet"], default: "lime" },
  description: { type: String, trim: true, maxlength: 240 },
  duration: { type: String, trim: true, required: true, maxlength: 40 },
  price: { ...money, required: true },
  salePrice: { ...money, default: null },
  features: {
    type: [{ type: String, trim: true, required: true, maxlength: 180 }],
    validate: { validator: items => items.length > 0 && items.length <= 30,
      message: "Enter 1 to 30 features." }
  },
  url: {
    type: String, trim: true, required: true, maxlength: 2048,
    default: "https://app.stockboxtech.com/#/user-login",
    validate: { validator(value) {
      try {
        const link = new URL(value);
        return link.protocol === "https:" && !link.username && !link.password;
      } catch { return false; }
    }, message: "Enter a valid HTTPS link." }
  },
  active: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger }
}, { timestamps: true });

schema.pre("validate", function () {
  if (this.salePrice != null && this.salePrice >= this.price) {
    this.invalidate("salePrice", "Discounted price must be below the regular price.");
  }
});

export default mongoose.model("Plan", schema);
