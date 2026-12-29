"use client";

import { useEffect, useMemo, useState } from "react";

type CityOption = {
  key: string;
  name_ar: string;
  name_fr: string;
};

const FALLBACK_CITIES: CityOption[] = [
  { key: "casablanca", name_ar: "الدار البيضاء", name_fr: "Casablanca" },
  { key: "rabat", name_ar: "الرباط", name_fr: "Rabat" },
  { key: "sale", name_ar: "سلا", name_fr: "Sale" },
  { key: "marrakech", name_ar: "مراكش", name_fr: "Marrakech" },
  { key: "fes", name_ar: "فاس", name_fr: "Fes" },
  { key: "agadir", name_ar: "أكادير", name_fr: "Agadir" },
  { key: "tanger", name_ar: "طنجة", name_fr: "Tanger" },
  { key: "tetouan", name_ar: "تطوان", name_fr: "Tetouan" },
];

type Props = {
  value: string;
  onChange: (value: string) => void;
  inputId?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  maxLength?: number;
  autoComplete?: string;
};

export function CityInput({
  value,
  onChange,
  inputId,
  placeholder = "اكتب أو اختر المدينة",
  className,
  required,
  maxLength = 80,
  autoComplete = "address-level2",
}: Props) {
  const [cities, setCities] = useState<CityOption[]>(FALLBACK_CITIES);
  const datalistId = useMemo(() => `city-suggestions-${inputId || "default"}`, [inputId]);

  useEffect(() => {
    let active = true;
    void fetch("/api/cities", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { cities?: CityOption[] };
      })
      .then((payload) => {
        if (!active || !payload?.cities?.length) return;
        setCities(payload.cities);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <input
        id={inputId}
        name="city"
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={className}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        list={datalistId}
      />
      <datalist id={datalistId}>
        {cities.map((city) => (
          <option key={city.key} value={city.name_ar}>
            {city.name_fr}
          </option>
        ))}
      </datalist>
    </>
  );
}
