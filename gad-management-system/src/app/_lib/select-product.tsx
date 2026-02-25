import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectGroup,
} from "@/components/ui/select";
import axios from "axios";
import { useState, useEffect, useMemo } from "react";

interface Product {
  product_id: number;
  name: string;
  isWithVariant: boolean;
  ProductVariants?: Variant[];
  purchase_amount: number | string;
  supplier_id?: number;
}

interface Variant {
  variant_id: number;
  name: string;
  purchase_amount: number | string;
}

interface ProductOption {
  value: string; // "product_id:variant_id" or "product_id:null"
  label: string;
  product_id: number;
  variant_id?: number;
  purchase_amount: number;
  supplier_id?: number;
}

const mapToOptions = (products: Product[]): ProductOption[] => {
  const options: ProductOption[] = [];
  products.forEach((p) => {
    const basePurchase = Number(p.purchase_amount);
    if (p.isWithVariant && p.ProductVariants?.length) {
      p.ProductVariants.forEach((v) => {
        options.push({
          value: `${p.product_id}:${v.variant_id}`,
          label: `${p.name} - ${v.name}`,
          product_id: p.product_id,
          variant_id: v.variant_id,
          purchase_amount: Number(v.purchase_amount),
          supplier_id: p.supplier_id,
        });
      });
    } else {
      options.push({
        value: `${p.product_id}:null`,
        label: p.name,
        product_id: p.product_id,
        purchase_amount: basePurchase,
        supplier_id: p.supplier_id,
      });
    }
  });
  return options;
};

export const SelectedProduct = ({
  title,
  selectedValue,
  onChange,
  supplierId,                 // ← pass selected supplier_id here
  onInvalidSelection,         // ← optional: clear invalid selection
}: {
  title: string;
  selectedValue: string;
  onChange: (product_id: number, variant_id?: number, purchase_amount?: number) => void;
  supplierId?: number;
  onInvalidSelection?: () => void;
}) => {
  const [allOptions, setAllOptions] = useState<ProductOption[]>([]);
  const [currentLabel, setCurrentLabel] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  // Fetch ALL products once
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/product/all-products`
        );
        const products: Product[] = data?.success?.data ?? data?.data ?? data ?? [];
        if (!mounted) return;
        setAllOptions(mapToOptions(products));
      } catch (e) {
        console.error("Error fetching products:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Filter client-side by supplierId
  const filteredOptions = useMemo(() => {
    if (!supplierId || supplierId <= 0) return allOptions;
    return allOptions.filter((o) => o.supplier_id === supplierId);
  }, [allOptions, supplierId]);

  // Keep label in sync; invalidate selection if not found in filtered list
  useEffect(() => {
    const match = filteredOptions.find((o) => o.value === selectedValue);
    if (match) {
      setCurrentLabel(match.label);
    } else {
      setCurrentLabel("");
      if (selectedValue && onInvalidSelection) onInvalidSelection();
    }
  }, [filteredOptions, selectedValue, onInvalidSelection]);

  const handleSelectChange = (value: string) => {
    const [pidStr, vidStr] = value.split(":");
    const product_id = Number(pidStr);
    const variant_id = vidStr === "null" ? undefined : Number(vidStr);
    const selected = filteredOptions.find((o) => o.value === value);

    if (selected) {
      setCurrentLabel(selected.label);
      onChange(product_id, variant_id, selected.purchase_amount);
    } else {
      onChange(product_id, variant_id);
    }
  };

  return (
    <Select onValueChange={handleSelectChange} value={selectedValue || ""}>
      <SelectTrigger>
        <SelectValue placeholder={title}>{currentLabel || title}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Products</SelectLabel>
          <SelectSeparator />
          {loading ? (
            <div className="px-3 py-2 text-sm text-muted-foreground">Loading…</div>
          ) : filteredOptions.length === 0 ? (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              {supplierId ? "No products for this supplier" : "No products found"}
            </div>
          ) : (
            filteredOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))
          )}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
