import { vehicleTypes } from "./site";

export const driverVehicleOptions = [...vehicleTypes, "A fleet of vehicles"];

/** Hidden in the form. Only bots fill it in. */
export const trapField = "leave-this-empty";

export type ContactState = {
  status: "idle" | "sent" | "error";
  message?: string;
  errors?: Record<string, string>;
};

type Field = { name: string; label: string; max?: number; optional?: boolean };

const fields: Record<"brand" | "driver", Field[]> = {
  brand: [
    { name: "company", label: "Company" },
    { name: "name", label: "Your name" },
    { name: "email", label: "Work email" },
    { name: "phone", label: "Phone" },
    { name: "brief", label: "What you are promoting", max: 2000, optional: true },
  ],
  driver: [
    { name: "driver-name", label: "Your name" },
    { name: "driver-phone", label: "Phone" },
    { name: "driver-email", label: "Email", optional: true },
    { name: "vehicle", label: "Vehicle" },
    { name: "area", label: "Where you usually drive", optional: true },
    { name: "consent", label: "Permission to call" },
  ],
};

export function parseEnquiry(form: FormData) {
  const audience: "brand" | "driver" = form.get("audience") === "driver" ? "driver" : "brand";
  const data: Record<string, string> = { audience };
  const errors: Record<string, string> = {};

  for (const { name, label, max = 200, optional } of fields[audience]) {
    const raw = form.get(name);
    const value = typeof raw === "string" ? raw.trim() : "";
    data[name] = value;

    if (!value && !optional) errors[name] = `${label} is required`;
    else if (value.length > max) errors[name] = `${label} is too long`;
    else if (name.endsWith("email") && value && !/^[^\s@,;:<>()"]+@[^\s@,;:<>()"]+\.[^\s@,;:<>()"]+$/.test(value)) errors[name] = "Enter a valid email address";
    else if (name.endsWith("phone") && value && value.replace(/\D/g, "").length < 9) errors[name] = "Enter a valid phone number";
    else if (name === "vehicle" && !driverVehicleOptions.includes(value)) errors[name] = "Choose a vehicle";
  }

  return { data, errors };
}
