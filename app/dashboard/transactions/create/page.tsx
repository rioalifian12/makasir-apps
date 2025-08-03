"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Product = {
  id: string;
  name: string;
  price: number;
};

type TransactionItem = {
  productId: string;
  quantity: number;
};

export default function CreateTransactionPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [items, setItems] = useState<TransactionItem[]>([
    { productId: "", quantity: 1 },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data);
    }

    fetchProducts();
  }, []);

  const addItem = () => {
    setItems([...items, { productId: "", quantity: 1 }]);
  };

  const removeItem = (index: number) => {
    const updatedItems = [...items];
    updatedItems.splice(index, 1);
    setItems(updatedItems);
  };

  const handleItemChange = (
    index: number,
    field: keyof TransactionItem,
    value: string | number
  ) => {
    const updatedItems = [...items];
    updatedItems[index][field] =
      field === "quantity" ? Number(value) : String(value);
    setItems(updatedItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user?.id) {
      router.push("/login");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session.user.id,
          items,
        }),
      });

      if (res.ok) {
        router.push("/transactions");
      } else {
        console.error("Gagal menyimpan transaksi");
      }
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-2xl p-4 mx-auto mt-10">
      <CardHeader>
        <CardTitle>Buat Transaksi</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-4 mb-4">
              <div className="flex-1">
                <Label htmlFor={`product-${index}`}>Produk</Label>
                <select
                  id={`product-${index}`}
                  value={item.productId}
                  onChange={(e) =>
                    handleItemChange(index, "productId", e.target.value)
                  }
                  required
                  className="w-full p-2 border border-gray-300 rounded"
                >
                  <option value="">-- Pilih Produk --</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor={`quantity-${index}`}>Jumlah</Label>
                <Input
                  id={`quantity-${index}`}
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(index, "quantity", e.target.value)
                  }
                  required
                />
              </div>

              <Button
                type="button"
                onClick={() => removeItem(index)}
                variant="destructive"
                className="self-end"
              >
                Hapus
              </Button>
            </div>
          ))}

          <Button
            type="button"
            onClick={addItem}
            variant="secondary"
            className="mb-4"
          >
            + Tambah Produk
          </Button>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Menyimpan..." : "Simpan Transaksi"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
