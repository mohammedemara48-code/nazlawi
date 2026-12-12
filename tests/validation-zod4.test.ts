import { describe, it, expect } from "vitest";
import { storeUpdateSchema, listingUpdateSchema, sectionUpdateSchema, productUpdateSchema, profileSchema, signupSchema, loginSchema, productCreateSchema } from "@/lib/validation";

// Guards against zod v4 behaviour changes (defaults inside .partial()/.optional(), error map).
describe("validation (zod v4 semantics)", () => {
  it("update schemas do not invent defaults for omitted fields", () => {
    expect(storeUpdateSchema.parse({ nameAr: "متجر" })).toEqual({ nameAr: "متجر" });
    expect(listingUpdateSchema.parse({ nameEn: "Item" })).toEqual({ nameEn: "Item" });
    expect(sectionUpdateSchema.parse({ nameAr: "قسم" })).toEqual({ nameAr: "قسم" });
    expect(productUpdateSchema.parse({ price: 5 })).toEqual({ price: 500 });
    expect(profileSchema.parse({ name: "Mo Em" })).toEqual({ name: "Mo Em" });
  });
  it("create schemas still apply defaults", () => {
    const p = productCreateSchema.parse({ nameAr: "منتج", price: "12.5" });
    expect(p).toMatchObject({ price: 1250, nameEn: "", descAr: "", unit: "piece", inStock: true, locationNote: "" });
    expect(signupSchema.parse({ name: "Mo Em", email: " A@B.co ", password: "12345678" })).toMatchObject({ email: "a@b.co", role: "RESIDENT" });
  });
  it("messages stay bilingual (custom and built-in)", () => {
    const bad = loginSchema.safeParse({ email: "nope" });
    expect(bad.success).toBe(false);
    const msgs = bad.error!.issues.map((i) => i.message);
    expect(msgs).toContain("البريد الإلكتروني غير صحيح|Invalid email");
    expect(msgs).toContain("هذا الحقل مطلوب|This field is required");
    const role = signupSchema.safeParse({ name: "Mo Em", email: "a@b.co", password: "12345678", role: "ADMIN" });
    expect(role.error!.issues[0].message).toBe("نوع الحساب غير صحيح|Invalid account type");
    const type = loginSchema.safeParse({ email: 5, password: "x" });
    expect(type.error!.issues[0].message).toBe("نوع القيمة غير صحيح|Invalid value type");
  });
});
