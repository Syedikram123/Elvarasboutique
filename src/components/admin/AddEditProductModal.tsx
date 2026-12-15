import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product, ProductCategory } from '../../types';
import { X, Sparkles, Image as ImageIcon } from 'lucide-react';
import { IMAGE_ASSETS } from '../../assets/imageAssets';

interface Props {
  productToEdit?: Product | null;
  onClose: () => void;
}

export const AddEditProductModal: React.FC<Props> = ({ productToEdit, onClose }) => {
  const { addProduct, updateProduct } = useApp();

  const [formData, setFormData] = useState({
    name: productToEdit?.name || '',
    category: (productToEdit?.category || 'Dresses') as ProductCategory,
    description: productToEdit?.description || '',
    details: productToEdit?.details?.join('\n') || 'Pure Handloom Silk\nBespoke Hand Embroidery\nDry Clean Only',
    price: productToEdit?.price?.toString() || '250',
    originalPrice: productToEdit?.originalPrice?.toString() || '',
    image: productToEdit?.image || IMAGE_ASSETS.emeraldDress,
    sizes: productToEdit?.sizes?.join(', ') || 'XS, S, M, L, XL',
    colors: productToEdit?.colors?.join(', ') || 'Emerald Green, Royal Gold',
    stockQuantity: productToEdit?.stockQuantity?.toString() || '5',
    lowStockThreshold: productToEdit?.lowStockThreshold?.toString() || '3',
    isAvailable: productToEdit?.isAvailable ?? true,
    featured: productToEdit?.featured ?? false,
  });

  React.useEffect(() => {
    setFormData({
      name: productToEdit?.name || '',
      category: (productToEdit?.category || 'Dresses') as ProductCategory,
      description: productToEdit?.description || '',
      details: productToEdit?.details?.join('\n') || 'Pure Handloom Silk\nBespoke Hand Embroidery\nDry Clean Only',
      price: productToEdit?.price?.toString() || '250',
      originalPrice: productToEdit?.originalPrice?.toString() || '',
      image: productToEdit?.image || IMAGE_ASSETS.emeraldDress,
      sizes: productToEdit?.sizes?.join(', ') || 'XS, S, M, L, XL',
      colors: productToEdit?.colors?.join(', ') || 'Emerald Green, Royal Gold',
      stockQuantity: productToEdit?.stockQuantity?.toString() || '5',
      lowStockThreshold: productToEdit?.lowStockThreshold?.toString() || '3',
      isAvailable: productToEdit?.isAvailable ?? true,
      featured: productToEdit?.featured ?? false,
    });
  }, [productToEdit]);

  const presetImages = [
    { label: 'Emerald Maxi Gown', path: IMAGE_ASSETS.emeraldDress },
    { label: 'Dusty Rose Saree', path: IMAGE_ASSETS.ethnicSaree },
    { label: 'Midnight Blue Lehenga', path: IMAGE_ASSETS.velvetLehenga },
    { label: 'Baroque Pearl Choker', path: IMAGE_ASSETS.pearlJewelry },
    { label: 'Atelier Salon', path: IMAGE_ASSETS.boutiqueHero },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const priceNum = parseFloat(formData.price) || 0;
    const origPriceNum = formData.originalPrice ? parseFloat(formData.originalPrice) : undefined;
    const stockNum = parseInt(formData.stockQuantity, 10) || 0;
    const thresholdNum = parseInt(formData.lowStockThreshold, 10) || 3;
    const sizesArray = formData.sizes.split(',').map((s) => s.trim()).filter(Boolean);
    const colorsArray = formData.colors.split(',').map((c) => c.trim()).filter(Boolean);
    const detailsArray = formData.details.split('\n').map((d) => d.trim()).filter(Boolean);

    if (productToEdit) {
      updateProduct(productToEdit.id, {
        name: formData.name,
        category: formData.category,
        description: formData.description,
        details: detailsArray,
        price: priceNum,
        originalPrice: origPriceNum,
        image: formData.image,
        sizes: sizesArray,
        colors: colorsArray,
        stockQuantity: stockNum,
        lowStockThreshold: thresholdNum,
        isAvailable: stockNum > 0 && formData.isAvailable,
        featured: formData.featured,
      });
    } else {
      addProduct({
        name: formData.name,
        category: formData.category,
        description: formData.description,
        details: detailsArray,
        price: priceNum,
        originalPrice: origPriceNum,
        image: formData.image,
        sizes: sizesArray.length ? sizesArray : ['Standard'],
        colors: colorsArray.length ? colorsArray : ['Natural'],
        stockQuantity: stockNum,
        lowStockThreshold: thresholdNum,
        isAvailable: stockNum > 0 && formData.isAvailable,
        featured: formData.featured,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-[#FAF8F5] border border-stone-300 w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-stone-200 bg-white flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-widest text-stone-500">
              Inventory &amp; Product Management · §7.2
            </div>
            <h2 className="text-xl font-serif font-medium text-stone-900">
              {productToEdit ? 'Edit Boutique Garment' : 'Add New Boutique Garment'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-md hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-stone-700 font-semibold mb-1">Product Title *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Aurelia Hand-Embroidered Chiffon Gown"
                className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-900 outline-none focus:border-stone-600 text-xs"
              />
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ProductCategory })}
                className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-900 outline-none focus:border-stone-600 text-xs"
              >
                <option value="Dresses">Dresses</option>
                <option value="Ethnic Wear">Ethnic Wear</option>
                <option value="Lehengas & Sets">Lehengas &amp; Sets</option>
                <option value="Fine Jewelry & Accessories">Fine Jewelry &amp; Accessories</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Price ($) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-900 outline-none focus:border-stone-600 text-xs"
                />
              </div>
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Compare Price ($)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={formData.originalPrice}
                  onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                  placeholder="Optional"
                  className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-900 outline-none focus:border-stone-600 text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-stone-700 font-semibold mb-1">Description *</label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide silhouette details, fabric origin, zari or zardozi embellishments..."
              className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-900 outline-none focus:border-stone-600 text-xs"
            />
          </div>

          {/* Preset Images Selection */}
          <div>
            <label className="block text-stone-700 font-semibold mb-1.5 flex items-center justify-between">
              <span>Select High-Resolution Atelier Image</span>
              <span className="text-stone-400 font-normal">Generated AI Studio Assets</span>
            </label>
            <div className="grid grid-cols-5 gap-2 mb-2">
              {presetImages.map((img) => (
                <div
                  key={img.path}
                  onClick={() => setFormData({ ...formData, image: img.path })}
                  className={`aspect-[4/3] rounded border-2 overflow-hidden cursor-pointer transition-all ${
                    formData.image === img.path
                      ? 'border-stone-900 ring-2 ring-stone-900/20'
                      : 'border-stone-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.path} alt={img.label} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <input
              type="text"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="Or enter custom image path or URL"
              className="w-full bg-white border border-stone-300 rounded px-3 py-1.5 text-stone-800 outline-none focus:border-stone-600 text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-stone-700 font-semibold mb-1">Available Sizes (comma separated)</label>
              <input
                type="text"
                value={formData.sizes}
                onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                placeholder="XS, S, M, L, XL"
                className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-900 outline-none focus:border-stone-600 text-xs"
              />
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">Colors (comma separated)</label>
              <input
                type="text"
                value={formData.colors}
                onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
                placeholder="Emerald Green, Gold Zari"
                className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-900 outline-none focus:border-stone-600 text-xs"
              />
            </div>
          </div>

          {/* Stock Quantities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-stone-100/70 border border-stone-200 rounded-lg">
            <div>
              <label className="block text-stone-700 font-semibold mb-1">Stock Quantity *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.stockQuantity}
                onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-900 outline-none focus:border-stone-600 text-xs"
              />
              <span className="text-[10px] text-stone-500">Auto-decremented when customers checkout.</span>
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">Low-Stock Alert Threshold</label>
              <input
                type="number"
                min="1"
                value={formData.lowStockThreshold}
                onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-900 outline-none focus:border-stone-600 text-xs"
              />
              <span className="text-[10px] text-stone-500">Triggers alert badge on Admin Dashboard (default 3).</span>
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isAvailable}
                onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                className="rounded border-stone-300 text-stone-900 focus:ring-stone-500"
              />
              <span className="text-stone-700 font-medium">Visible in Online Catalogue</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="rounded border-stone-300 text-stone-900 focus:ring-stone-500"
              />
              <span className="text-stone-700 font-medium">Feature on Homepage</span>
            </label>
          </div>

          {/* Submit buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-stone-300 text-stone-700 rounded hover:bg-stone-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded font-medium transition-colors cursor-pointer"
            >
              {productToEdit ? 'Save Changes' : 'Create Product'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
