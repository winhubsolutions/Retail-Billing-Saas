import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import * as bcrypt from "bcryptjs";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name is too short"),
  businessName: z.string().min(2, "Business name is too short"),
  businessPhone: z.string().min(10, "Phone number is too short"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  gstNumber: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const rateLimitRes = await checkRateLimit(req, { limit: 3, windowMs: 60 * 60 * 1000 }); // 3 per hour
    if (rateLimitRes) return rateLimitRes;

    const body = await req.json();
    const { 
        email, 
        password, 
        businessName, 
        fullName, 
        businessPhone,
        gstNumber,
        address,
        city,
        state,
        pincode
    } = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json({ message: "User with this email already exists" }, { status: 400 });
    }

    // Create Business and Admin User in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const business = await tx.business.create({
        data: {
          name: businessName,
          email: email, // Set initial business email to admin email
          phone: businessPhone,
          gstNumber,
          address,
          city,
          state,
          pincode
        }
      });

      // 1. Create Default Store
      const store = await tx.store.create({
          data: {
              businessId: business.id,
              name: "Main Store",
              // code: "main", // Default is "main" in schema, removing to avoid potential client validation error if out of sync
              isDefault: true,
              address: address,
              phone: businessPhone,
              email: email,
          } as any // eslint-disable-line @typescript-eslint/no-explicit-any
      });

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await tx.user.create({
        data: {
          name: fullName,
          email,
          password: hashedPassword,
          role: "OWNER",
          businessId: business.id,
          storeId: store.id // Assign to the default store
        }
      });

      // 2. Assign user to the store explicitly in UserStore join table
      if (tx.userStore) {
        await tx.userStore.create({
            data: {
                userId: user.id,
                storeId: store.id
            }
        });
      }

      // 3. Initialize Tax Config
      if (tx.taxConfig) {
        await tx.taxConfig.create({
          data: {
            businessId: business.id,
            gstEnabled: false,
            defaultTax: 0,
          }
        });
      } else {
        console.warn("TaxConfig model not found in Prisma Client, skipping initialization.");
      }

      // 4. Initialize Subscription record
      if (tx.subscription) {
        await tx.subscription.create({
          data: {
              businessId: business.id,
              plan: "FREE",
              status: "TRIAL",
              userLimit: 5,
              storeLimit: 2,
              invoiceLimit: 500,
              startDate: new Date(),
          }
        });
      } else {
        console.warn("Subscription model not found in Prisma Client, skipping initialization.");
      }

      return { business, user };

    });

    return NextResponse.json({ 
      message: "Registration successful",
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        businessId: result.user.businessId
      }
    });

  } catch (error: any) {
    if (error instanceof z.ZodError) {
        const msg = error.issues && error.issues.length > 0 ? error.issues[0].message : "Validation error";
        return NextResponse.json({ message: msg }, { status: 400 });
    }
    console.error("Registration error details:", error);
    const errorMessage = error?.message || "Something went wrong";
    return NextResponse.json({ message: `Registration failed: ${errorMessage}` }, { status: 500 });
  }
}
