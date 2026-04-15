/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Heart, Menu, Star, ChevronRight, Watch, Truck, ShieldCheck, Clock, X, Plus, Minus, Trash2, CheckCircle, Package, MapPin, Check, Smartphone, CreditCard, Landmark, Wallet, Banknote, ChevronDown } from 'lucide-react';

const WATCHES = [
  { id: 1, brand: "Rolex", name: "Submariner Date", price: 1, rating: 4.9, reviews: 128, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80", tag: "Test Offer", categories: ["Men's Watches", "Luxury Brands", "Sale %"] },
  { id: 2, brand: "Omega", name: "Speedmaster Professional", price: 899, rating: 4.8, reviews: 95, image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80", tag: "New", categories: ["Men's Watches", "Luxury Brands", "New Arrivals"] },
  { id: 5, brand: "Patek Philippe", name: "Nautilus", price: 799, rating: 5.0, reviews: 12, image: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=800&q=80", tag: "Premium", categories: ["Men's Watches", "Luxury Brands"] },
  { id: 7, brand: "Breitling", name: "Navitimer B01", price: 950, rating: 4.7, reviews: 53, image: "https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=80", categories: ["Men's Watches", "Luxury Brands"] },
  { id: 8, brand: "Cartier", name: "Santos de Cartier", price: 599, rating: 4.9, reviews: 88, image: "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=800&q=80", categories: ["Women's Watches", "Luxury Brands"] },
  { id: 9, brand: "Apple", name: "Watch Series 9", price: 850, rating: 4.9, reviews: 420, image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=800&q=80", tag: "Smart", categories: ["Smartwatches", "New Arrivals", "Men's Watches", "Women's Watches"] },
  { id: 10, brand: "Samsung", name: "Galaxy Watch 6", price: 920, rating: 4.8, reviews: 280, image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches", "Women's Watches"] },
  { id: 11, brand: "Garmin", name: "Fenix 7", price: 780, rating: 4.7, reviews: 115, image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches"] },
  { id: 12, brand: "Fitbit", name: "Sense 2", price: 890, rating: 4.9, reviews: 670, image: "https://images.unsplash.com/photo-1557438159-51eec7a6c9e8?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Women's Watches", "Sale %"] },
  { id: 13, brand: "Apple", name: "Watch Ultra 2", price: 999, rating: 4.6, reviews: 89, image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80", tag: "Popular", categories: ["Smartwatches", "Men's Watches"] },
  { id: 14, brand: "Amazfit", name: "GTR 4", price: 750, rating: 4.7, reviews: 104, image: "https://images.unsplash.com/photo-1544117519-31a4b719223d?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches"] },
  { id: 15, brand: "Fossil", name: "Gen 6", price: 880, rating: 4.8, reviews: 340, image: "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Women's Watches", "Men's Watches"] },
  { id: 16, brand: "Withings", name: "ScanWatch", price: 550, rating: 4.8, reviews: 256, image: "https://images.unsplash.com/photo-1617043786394-f977fa12eddf?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Women's Watches"] },
  { id: 17, brand: "Suunto", name: "9 Peak", price: 690, rating: 5.0, reviews: 142, image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches"] },
  { id: 18, brand: "Polar", name: "Vantage V2", price: 820, rating: 4.7, reviews: 76, image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches"] },
  { id: 19, brand: "Mobvoi", name: "TicWatch Pro 5", price: 450, rating: 4.6, reviews: 198, image: "https://images.unsplash.com/photo-1557438159-51eec7a6c9e8?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches", "Sale %"] },
  { id: 20, brand: "Huawei", name: "Watch GT 4", price: 399, rating: 4.8, reviews: 112, image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches", "Women's Watches"] },
];

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Favorites State
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  
  // Category State
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  const toggleFavorite = (id: number) => {
    setFavorites(prev => {
      if (prev.includes(id)) {
        return prev.filter(fId => fId !== id);
      } else {
        return [...prev, id];
      }
    });
  };
  
  // Cart & Checkout State
  const [cart, setCart] = useState<{watch: typeof WATCHES[0], quantity: number}[]>([]);
  const [selectedWatch, setSelectedWatch] = useState<typeof WATCHES[0] | null>(null);
  const [productQty, setProductQty] = useState(1);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    zipCode: ''
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<any | null>(null);
  const [progressWidth, setProgressWidth] = useState("0%");
  
  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [selectedUpiApp, setSelectedUpiApp] = useState('phonepe');

  const displayedWatches = WATCHES.filter(watch => {
    const matchesSearch = watch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          watch.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFavorites = showFavoritesOnly ? favorites.includes(watch.id) : true;
    const matchesCategory = selectedCategory ? watch.categories?.includes(selectedCategory) : true;
    return matchesSearch && matchesFavorites && matchesCategory;
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    if (placedOrder) {
      setTimeout(() => setProgressWidth("20%"), 100);
    } else {
      setProgressWidth("0%");
    }
  }, [placedOrder]);

  // Derived State
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + (item.watch.price * item.quantity), 0);

  // Handlers
  const openProduct = (watch: typeof WATCHES[0]) => {
    setSelectedWatch(watch);
    setProductQty(1);
  };

  const addToCart = (watch: typeof WATCHES[0], quantity: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.watch.id === watch.id);
      if (existing) {
        return prev.map(item => 
          item.watch.id === watch.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { watch, quantity }];
    });
  };

  const handleAddToCart = () => {
    if (selectedWatch) {
      addToCart(selectedWatch, productQty);
      showToast(`${productQty}x ${selectedWatch.name} added to cart`);
      setSelectedWatch(null);
    }
  };

  const handleBuyNow = () => {
    if (selectedWatch) {
      addToCart(selectedWatch, productQty);
      setSelectedWatch(null);
      setIsCheckoutOpen(true);
    }
  };

  const updateCartQty = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.watch.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.watch.id !== id));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const placeOrderFinal = async (paymentId?: string) => {
      const products = cart.map(item => `${item.quantity}x ${item.watch.name}`).join(', ');
      const address = `${formData.street}, ${formData.city}, ${formData.zipCode}`;
      
      // Send to Google Sheets
      const scriptUrl = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL || "https://script.google.com/macros/s/AKfycbx9iqVOsjr2FOLW2bOel14-9tRJK_Ri6yERQUavYP2U0nutEKavN6GDGNqGeiIFbcdT/exec";
      
      if (scriptUrl) {
        const data = new FormData();
        data.append('firstName', formData.firstName);
        data.append('lastName', formData.lastName);
        data.append('email', formData.email);
        data.append('address', address);
        data.append('productName', products);
        data.append('amount', cartTotal.toString());
        data.append('dateTime', new Date().toLocaleString());
        if (paymentId) data.append('paymentId', paymentId);

        try {
          await fetch(scriptUrl, {
            method: 'POST',
            mode: 'no-cors',
            body: data
          });
          console.log("Order saved to Google Sheets");
        } catch (error) {
          console.error("Error saving to Google Sheets:", error);
        }
      } else {
        console.warn("Google Apps Script URL not set. Skipping sheet update.");
      }
      
      // Generate UPI Deep Link
      const upiId = "9334387983@nyes";
      const payeeName = "Chronos Luxury Watches";
      const amount = cartTotal.toFixed(2);
      const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR`;

      // Order Confirmation Data
      const orderId = "ORD-" + Math.random().toString(36).substr(2, 9).toUpperCase();
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 5);
      
      setPlacedOrder({
        id: orderId,
        items: [...cart],
        total: cartTotal,
        date: new Date(),
        estimatedDelivery: deliveryDate,
        upiUrl: upiUrl,
        upiId: upiId,
        paymentMethod: paymentMethod === 'COD' ? 'Cash on Delivery' : paymentMethod,
        paymentId: paymentId
      });

      setProgressWidth("0%");
      showToast("Order placed successfully!");
      setIsCheckoutOpen(false);
      setCart([]);
      setFormData({ firstName: '', lastName: '', email: '', street: '', city: '', zipCode: '' });
      
      // Start animated tracking timeline
      setTimeout(() => { setProgressWidth("25%"); showToast("Order Packed"); }, 3000);
      setTimeout(() => { setProgressWidth("50%"); showToast("Order Shipped"); }, 6000);
      setTimeout(() => { setProgressWidth("75%"); showToast("Out for Delivery"); }, 9000);
      setTimeout(() => { setProgressWidth("100%"); showToast("Delivered!"); }, 12000);
    };

    if (paymentMethod === 'COD') {
      placeOrderFinal();
    } else {
      const res = await loadRazorpay();
      if (!res) {
        showToast("Razorpay SDK failed to load. Are you online?");
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_HERE',
        amount: cartTotal * 100,
        currency: 'INR',
        name: 'Chronos Luxury Watches',
        description: 'Order Payment',
        handler: function (response: any) {
          showToast("Payment Successful!");
          placeOrderFinal(response.razorpay_payment_id);
        },
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          contact: '9999999999'
        },
        theme: {
          color: '#0f172a'
        }
      };
      
      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.on('payment.failed', function (response: any) {
        showToast("Payment Failed. Please try again.");
      });
      paymentObject.open();
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 font-sans selection:bg-slate-900 selection:text-white relative">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Mobile Menu Button */}
            <button 
              className="lg:hidden p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="bg-slate-900 text-white p-2 rounded-lg">
                <Watch className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold tracking-tight hidden sm:block">CHRONOS</span>
            </div>

            {/* Search Bar (Desktop) */}
            <div className="hidden lg:flex flex-1 max-w-2xl mx-8">
              <div className="relative w-full group">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for premium watches, brands, or collections..."
                  className="w-full bg-slate-100 border-2 border-transparent rounded-full py-3 pl-12 pr-6 focus:bg-white focus:border-slate-900 focus:outline-none transition-all duration-300"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
              </div>
            </div>

            {/* Icons */}
            <div className="flex items-center gap-2 sm:gap-4">
              <button 
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className={`hidden sm:flex items-center justify-center w-12 h-12 rounded-full transition-colors relative group ${showFavoritesOnly ? 'bg-red-50' : 'hover:bg-slate-100'}`}
              >
                <Heart className={`w-6 h-6 transition-colors ${showFavoritesOnly ? 'text-red-500 fill-current' : 'text-slate-600 group-hover:text-red-500'}`} />
                {favorites.length > 0 && (
                  <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                    {favorites.length}
                  </span>
                )}
              </button>
              <button 
                onClick={() => setIsCheckoutOpen(true)}
                className="flex items-center justify-center w-12 h-12 rounded-full hover:bg-slate-100 transition-colors relative group"
              >
                <ShoppingCart className="w-6 h-6 text-slate-600 group-hover:text-slate-900 transition-colors" />
                {cartItemCount > 0 && (
                  <span className="absolute top-2 right-2 w-4 h-4 bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                    {cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="lg:hidden pb-4">
            <div className="relative w-full group">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search watches..."
                className="w-full bg-slate-100 border-2 border-transparent rounded-full py-3 pl-12 pr-6 focus:bg-white focus:border-slate-900 focus:outline-none transition-all duration-300"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
            </div>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="hidden lg:block border-t border-gray-100 bg-white">
          <div className="container mx-auto px-4">
            <ul className="flex items-center gap-8 py-3 text-sm font-medium text-slate-600">
              {["New Arrivals", "Men's Watches", "Women's Watches", "Boys' Watches", "Girls' Watches", "Luxury Brands", "Smartwatches", "Sale %"].map((category) => (
                <li 
                  key={category}
                  onClick={() => setSelectedCategory(category === selectedCategory ? null : category)}
                  className={`cursor-pointer transition-colors ${
                    selectedCategory === category 
                      ? 'text-slate-900 font-bold border-b-2 border-slate-900 pb-1 -mb-[5px]' 
                      : category === 'Sale %' 
                        ? 'text-red-500 hover:text-red-600' 
                        : 'hover:text-slate-900'
                  }`}
                >
                  {category}
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 absolute w-full shadow-lg z-50">
            <ul className="flex flex-col py-2 text-sm font-medium text-slate-600">
              {["New Arrivals", "Men's Watches", "Women's Watches", "Boys' Watches", "Girls' Watches", "Luxury Brands", "Smartwatches", "Sale %"].map((category) => (
                <li 
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category === selectedCategory ? null : category);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`px-4 py-3 cursor-pointer border-b border-gray-50 ${
                    selectedCategory === category 
                      ? 'bg-slate-50 text-slate-900 font-bold' 
                      : category === 'Sale %'
                        ? 'text-red-500 hover:bg-slate-50'
                        : 'hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {category}
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1604242692760-2f7b0c26856d?auto=format&fit=crop&w=2000&q=80"
            alt="Luxury Watch"
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent"></div>
        </div>
        <div className="container mx-auto px-4 py-24 sm:py-32 relative z-10">
          <div className="max-w-2xl">
            <span className="inline-block py-1 px-3 rounded-full bg-white/10 border border-white/20 text-sm font-medium tracking-wider mb-6 backdrop-blur-sm">
              NEW COLLECTION 2026
            </span>
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6 leading-tight">
              Discover Timeless <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-500">Elegance</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 mb-10 max-w-lg leading-relaxed">
              Explore our curated collection of premium timepieces from the world's most prestigious watchmakers.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="bg-white text-slate-900 px-8 py-4 rounded-full font-semibold hover:bg-slate-100 transition-colors flex items-center gap-2">
                Shop Now <ChevronRight className="w-5 h-5" />
              </button>
              <button className="bg-transparent border border-white/30 text-white px-8 py-4 rounded-full font-semibold hover:bg-white/10 transition-colors backdrop-blur-sm">
                View Brands
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="py-16 sm:py-24 container mx-auto px-4">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
              {showFavoritesOnly ? "Your Favorites" : searchQuery ? "Search Results" : selectedCategory ? selectedCategory : "Trending Timepieces"}
            </h2>
            <p className="text-slate-500">
              {showFavoritesOnly ? "Watches you've saved for later" : searchQuery ? `Showing results for "${searchQuery}"` : selectedCategory ? `Explore our collection of ${selectedCategory.toLowerCase()}` : "The most coveted watches this week"}
            </p>
          </div>
          <button 
            onClick={() => {
              setSearchQuery("");
              setShowFavoritesOnly(false);
              setSelectedCategory(null);
            }}
            className="hidden sm:flex items-center gap-1 text-slate-900 font-medium hover:underline underline-offset-4"
          >
            View All <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {displayedWatches.length === 0 ? (
          <div className="text-center py-20">
            <Watch className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No watches found</h3>
            <p className="text-slate-500 mb-6">Try adjusting your search or filters.</p>
            <button 
              onClick={() => {
                setSearchQuery("");
                setShowFavoritesOnly(false);
                setSelectedCategory(null);
              }}
              className="px-6 py-3 bg-slate-900 text-white font-bold rounded-full hover:bg-slate-800 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
            {displayedWatches.map((watch) => (
              <div 
                key={watch.id} 
                onClick={() => openProduct(watch)}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 flex flex-col cursor-pointer"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
                {watch.tag && (
                  <div className="absolute top-4 left-4 z-10 bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-full tracking-wide uppercase">
                    {watch.tag}
                  </div>
                )}
                <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    toggleFavorite(watch.id);
                  }}
                  className={`absolute top-4 right-4 z-10 p-2.5 bg-white/80 backdrop-blur-md rounded-full hover:bg-white shadow-sm transition-all duration-300 translate-y-2 lg:translate-y-0 group-hover:translate-y-0 ${
                    favorites.includes(watch.id) 
                      ? 'text-red-500 opacity-100' 
                      : 'text-slate-600 hover:text-red-500 opacity-100 lg:opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${favorites.includes(watch.id) ? 'fill-current' : ''}`} />
                </button>
                <img
                  src={watch.image}
                  alt={watch.name}
                  className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Content */}
              <div className="p-6 flex flex-col flex-1">
                <div className="text-sm font-medium text-slate-500 mb-1">{watch.brand}</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">{watch.name}</h3>
                
                <div className="flex items-center gap-1 mb-4">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < Math.floor(watch.rating) ? 'fill-current' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <span className="text-sm text-slate-500 ml-1">({watch.reviews})</span>
                </div>

                <div className="mt-auto flex items-center justify-between">
                  <div className="text-xl font-bold text-slate-900">
                    {formatPrice(watch.price)}
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); openProduct(watch); }}
                    className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-900 hover:bg-slate-900 hover:text-white transition-colors group/btn"
                  >
                    <ShoppingCart className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
        
        <div className="mt-10 sm:hidden flex justify-center">
          <button 
            onClick={() => {
              setSearchQuery("");
              setShowFavoritesOnly(false);
              setSelectedCategory(null);
            }}
            className="flex items-center gap-2 text-slate-900 font-medium border-2 border-slate-900 px-6 py-3 rounded-full hover:bg-slate-900 hover:text-white transition-colors"
          >
            View All Watches <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16 border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center p-6">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-900">
                <Truck className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold mb-2">Free Premium Delivery</h3>
              <p className="text-slate-500">Complimentary insured shipping on all orders worldwide.</p>
            </div>
            <div className="flex flex-col items-center p-6">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-900">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold mb-2">Authenticity Guaranteed</h3>
              <p className="text-slate-500">Every timepiece is certified authentic by our master watchmakers.</p>
            </div>
            <div className="flex flex-col items-center p-6">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-900">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold mb-2">5-Year Warranty</h3>
              <p className="text-slate-500">Extended protection plan included with every purchase.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-16 border-t border-slate-800">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-6 text-white">
              <Watch className="w-8 h-8" />
              <span className="text-2xl font-bold tracking-tight">CHRONOS</span>
            </div>
            <p className="text-slate-400 mb-6 leading-relaxed">
              The ultimate destination for luxury timepieces. We offer an exclusive selection of the world's finest watches.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Shop</h4>
            <ul className="space-y-4">
              <li><a href="#" className="hover:text-white transition-colors">New Arrivals</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Best Sellers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Men's Watches</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Women's Watches</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Boys' Watches</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Girls' Watches</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Support</h4>
            <ul className="space-y-4">
              <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Warranty</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Newsletter</h4>
            <p className="text-slate-400 mb-4">Subscribe to receive updates, access to exclusive deals, and more.</p>
            <div className="flex">
              <input type="email" placeholder="Enter your email" className="bg-slate-800 border border-slate-700 text-white px-4 py-2 rounded-l-lg focus:outline-none focus:border-slate-500 w-full" />
              <button className="bg-white text-slate-900 px-4 py-2 rounded-r-lg font-medium hover:bg-slate-200 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-16 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} Chronos Luxury Watches. All rights reserved.
        </div>
      </footer>

      {/* Product Modal */}
      {selectedWatch && (
        <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl flex flex-col md:flex-row relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setSelectedWatch(null)} 
              className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full hover:bg-gray-100 transition-colors shadow-sm"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="md:w-1/2 bg-slate-50 relative">
              <img 
                src={selectedWatch.image} 
                alt={selectedWatch.name} 
                className="w-full h-64 md:h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="md:w-1/2 p-8 flex flex-col">
              <div className="text-sm font-medium text-slate-500 mb-1 tracking-wider uppercase">{selectedWatch.brand}</div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">{selectedWatch.name}</h2>
              
              <div className="flex items-center gap-2 mb-6">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(selectedWatch.rating) ? 'fill-current' : 'text-gray-300'}`} />
                  ))}
                </div>
                <span className="text-sm text-slate-500">({selectedWatch.reviews} reviews)</span>
              </div>

              <div className="text-3xl font-bold text-slate-900 mb-8">
                {formatPrice(selectedWatch.price)}
              </div>
              
              <div className="mb-8">
                <label className="block text-sm font-medium text-slate-700 mb-3">Quantity</label>
                <div className="flex items-center border border-gray-200 rounded-full w-36 bg-slate-50">
                  <button 
                    onClick={() => setProductQty(Math.max(1, productQty - 1))} 
                    className="p-3 text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="flex-1 text-center font-semibold text-lg">{productQty}</span>
                  <button 
                    onClick={() => setProductQty(productQty + 1)} 
                    className="p-3 text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-auto flex flex-col gap-3">
                <button 
                  onClick={handleAddToCart} 
                  className="w-full py-4 rounded-full border-2 border-slate-900 text-slate-900 font-bold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-5 h-5" /> Add to Cart
                </button>
                <button 
                  onClick={handleBuyNow} 
                  className="w-full py-4 rounded-full bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl flex flex-col lg:flex-row relative my-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <button 
              onClick={() => setIsCheckoutOpen(false)} 
              className="absolute top-4 right-4 z-20 p-2 bg-slate-100 rounded-full hover:bg-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            {/* Left: Form */}
            <div className="lg:w-3/5 p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-gray-100 overflow-y-auto max-h-[85vh]">
              <h2 className="text-2xl font-bold text-slate-900 mb-8">Checkout Details</h2>
              <form className="space-y-6" onSubmit={handleCheckoutSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">First Name</label>
                    <input required type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all" placeholder="John" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Last Name</label>
                    <input required type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all" placeholder="Doe" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                  <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all" placeholder="john@example.com" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Street Address</label>
                  <input required type="text" name="street" value={formData.street} onChange={handleInputChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all" placeholder="123 Luxury Ave" />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">City</label>
                    <input required type="text" name="city" value={formData.city} onChange={handleInputChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all" placeholder="New York" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Zip Code</label>
                    <input required type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all" placeholder="10001" />
                  </div>
                </div>
                
                <div className="pt-6 border-t border-gray-100 mt-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Payment Options</h3>
                  <div className="space-y-3">
                    {/* UPI */}
                    <div className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'UPI' ? 'border-slate-900 bg-slate-50' : 'border-gray-200 hover:border-slate-300'}`} onClick={() => setPaymentMethod('UPI')}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'UPI' ? 'border-slate-900' : 'border-gray-300'}`}>
                          {paymentMethod === 'UPI' && <div className="w-2.5 h-2.5 bg-slate-900 rounded-full"></div>}
                        </div>
                        <Smartphone className="w-5 h-5 text-slate-600" />
                        <span className="font-medium text-slate-900">UPI (PhonePe, Google Pay, Paytm)</span>
                      </div>
                      {paymentMethod === 'UPI' && (
                        <div className="mt-4 ml-8 grid grid-cols-3 gap-3">
                          {['phonepe', 'gpay', 'paytm', 'bhim', 'navi', 'famapp'].map(app => (
                            <div 
                              key={app}
                              onClick={(e) => { e.stopPropagation(); setSelectedUpiApp(app); }}
                              className={`border rounded-lg p-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${selectedUpiApp === app ? 'border-slate-900 bg-white' : 'border-gray-200 bg-white hover:border-slate-300'}`}
                            >
                              <span className="text-xs font-medium capitalize">{app === 'gpay' ? 'GPay' : app}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Cards */}
                    <div className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'CARD' ? 'border-slate-900 bg-slate-50' : 'border-gray-200 hover:border-slate-300'}`} onClick={() => setPaymentMethod('CARD')}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'CARD' ? 'border-slate-900' : 'border-gray-300'}`}>
                          {paymentMethod === 'CARD' && <div className="w-2.5 h-2.5 bg-slate-900 rounded-full"></div>}
                        </div>
                        <CreditCard className="w-5 h-5 text-slate-600" />
                        <span className="font-medium text-slate-900">Credit / Debit / ATM Card</span>
                      </div>
                    </div>

                    {/* Net Banking */}
                    <div className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'NETBANKING' ? 'border-slate-900 bg-slate-50' : 'border-gray-200 hover:border-slate-300'}`} onClick={() => setPaymentMethod('NETBANKING')}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'NETBANKING' ? 'border-slate-900' : 'border-gray-300'}`}>
                          {paymentMethod === 'NETBANKING' && <div className="w-2.5 h-2.5 bg-slate-900 rounded-full"></div>}
                        </div>
                        <Landmark className="w-5 h-5 text-slate-600" />
                        <span className="font-medium text-slate-900">Net Banking</span>
                      </div>
                    </div>

                    {/* Wallets */}
                    <div className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'WALLET' ? 'border-slate-900 bg-slate-50' : 'border-gray-200 hover:border-slate-300'}`} onClick={() => setPaymentMethod('WALLET')}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'WALLET' ? 'border-slate-900' : 'border-gray-300'}`}>
                          {paymentMethod === 'WALLET' && <div className="w-2.5 h-2.5 bg-slate-900 rounded-full"></div>}
                        </div>
                        <Wallet className="w-5 h-5 text-slate-600" />
                        <span className="font-medium text-slate-900">Wallets</span>
                      </div>
                    </div>

                    {/* COD */}
                    <div className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'COD' ? 'border-slate-900 bg-slate-50' : 'border-gray-200 hover:border-slate-300'}`} onClick={() => setPaymentMethod('COD')}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'COD' ? 'border-slate-900' : 'border-gray-300'}`}>
                          {paymentMethod === 'COD' && <div className="w-2.5 h-2.5 bg-slate-900 rounded-full"></div>}
                        </div>
                        <Banknote className="w-5 h-5 text-slate-600" />
                        <span className="font-medium text-slate-900">Cash on Delivery</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="pt-6">
                  <button 
                    type="submit" 
                    disabled={cart.length === 0}
                    className="w-full py-4 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors text-lg shadow-lg shadow-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {paymentMethod === 'COD' ? 'Place Order' : `Pay ${formatPrice(cartTotal)}`}
                  </button>
                </div>
              </form>
            </div>

            {/* Right: Order Summary */}
            <div className="lg:w-2/5 p-6 sm:p-10 bg-slate-50 flex flex-col max-h-[85vh]">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Order Summary</h3>
              
              {cart.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 py-12">
                  <ShoppingCart className="w-16 h-16 mb-4 text-slate-300" />
                  <p>Your cart is empty.</p>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto pr-2 space-y-4 mb-6 custom-scrollbar">
                    {cart.map(item => (
                      <div key={item.watch.id} className="flex gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <img src={item.watch.image} alt={item.watch.name} className="w-20 h-20 object-cover rounded-lg bg-slate-100" referrerPolicy="no-referrer" />
                        <div className="flex-1 flex flex-col justify-center">
                          <div className="text-xs text-slate-500 uppercase tracking-wider">{item.watch.brand}</div>
                          <div className="font-bold text-slate-900 text-sm line-clamp-1 mb-1">{item.watch.name}</div>
                          <div className="font-medium text-slate-900">
                            {formatPrice(item.watch.price)}
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center border border-gray-200 rounded-lg bg-slate-50">
                              <button onClick={() => updateCartQty(item.watch.id, -1)} className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors"><Minus className="w-3 h-3" /></button>
                              <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                              <button onClick={() => updateCartQty(item.watch.id, 1)} className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors"><Plus className="w-3 h-3" /></button>
                            </div>
                            <button onClick={() => removeFromCart(item.watch.id)} className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-lg transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t border-gray-200 pt-6 space-y-4 mt-auto">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span className="font-medium text-slate-900">{formatPrice(cartTotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Shipping</span>
                      <span className="text-emerald-600 font-medium">Free</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold text-slate-900 pt-4 border-t border-gray-200">
                      <span>Total</span>
                      <span>{formatPrice(cartTotal)}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Order Confirmation Page */}
      {placedOrder && (
        <div className="fixed inset-0 bg-gray-50 z-[70] overflow-y-auto animate-in fade-in duration-300">
          <div className="container mx-auto px-4 py-12 max-w-4xl">
            <button 
              onClick={() => setPlacedOrder(null)}
              className="mb-8 flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors font-medium"
            >
              <ChevronRight className="w-5 h-5 rotate-180" /> Back to Store
            </button>
            
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-slate-900 text-white p-8 sm:p-12 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, white 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
                <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/30 relative z-10">
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-2 relative z-10">Order Confirmed!</h2>
                <p className="text-slate-300 text-lg relative z-10">Thank you for your purchase. Your order has been received.</p>
                <div className="mt-8 inline-block bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-6 py-3 relative z-10">
                  <p className="text-sm text-slate-300 mb-1">Order ID</p>
                  <p className="text-xl font-mono font-bold tracking-wider">{placedOrder.id}</p>
                </div>
              </div>

              <div className="p-8 sm:p-12">
                <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-8 bg-slate-50 p-6 rounded-2xl border border-gray-100">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-900 mb-1">Estimated Delivery</h3>
                    <p className="text-emerald-600 font-semibold text-lg mb-6">
                      {placedOrder.estimatedDelivery.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                    
                    <div className="mb-4">
                      <span className="text-sm text-slate-500 font-medium">Payment Method:</span>
                      <p className="text-slate-900 font-bold">{placedOrder.paymentMethod === 'UPI' ? 'UPI' : placedOrder.paymentMethod === 'CARD' ? 'Credit / Debit Card' : placedOrder.paymentMethod === 'NETBANKING' ? 'Net Banking' : placedOrder.paymentMethod === 'WALLET' ? 'Wallet' : 'Cash on Delivery'}</p>
                    </div>

                    {placedOrder.paymentMethod !== 'Cash on Delivery' ? (
                      <>
                        <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg font-medium mb-4">
                          <CheckCircle className="w-5 h-5" />
                          Payment Successful
                        </div>
                        {placedOrder.paymentId && (
                          <p className="text-sm text-slate-500 font-mono">Txn ID: {placedOrder.paymentId}</p>
                        )}
                      </>
                    ) : (
                      <p className="text-slate-600 mb-4">You can pay using Cash or UPI at the time of delivery.</p>
                    )}
                  </div>
                </div>

                {/* Tracking Timeline */}
                <div className="mb-16">
                  <h3 className="text-lg font-bold text-slate-900 mb-8">Order Status</h3>
                  <div className="relative">
                    {/* Progress Bar Background */}
                    <div className="absolute top-5 left-[10%] right-[10%] h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      {/* Animated Progress */}
                      <div 
                        className="absolute top-0 left-0 h-full bg-emerald-500 transition-all duration-1000 ease-out"
                        style={{ width: progressWidth }}
                      ></div>
                    </div>
                    
                    {/* Steps */}
                    <div className="flex justify-between relative z-10">
                      {[
                        { label: 'Ordered', icon: CheckCircle },
                        { label: 'Packed', icon: Package },
                        { label: 'Shipped', icon: Truck },
                        { label: 'Out for Delivery', icon: MapPin },
                        { label: 'Delivered', icon: Check },
                      ].map((step, i) => {
                        const isActive = 
                          (i === 0) || 
                          (i === 1 && (progressWidth === '25%' || progressWidth === '50%' || progressWidth === '75%' || progressWidth === '100%')) ||
                          (i === 2 && (progressWidth === '50%' || progressWidth === '75%' || progressWidth === '100%')) ||
                          (i === 3 && (progressWidth === '75%' || progressWidth === '100%')) ||
                          (i === 4 && progressWidth === '100%');
                          
                        return (
                          <div key={step.label} className="flex flex-col items-center w-1/5">
                            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mb-3 transition-colors duration-500 ${isActive ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-white border-2 border-gray-200 text-gray-400'}`}>
                              <step.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                            </div>
                            <span className={`text-xs sm:text-sm font-medium text-center ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-6">Order Summary</h3>
                  <div className="space-y-4 mb-6">
                    {placedOrder.items.map((item: any) => (
                      <div key={item.watch.id} className="flex items-center gap-4">
                        <img src={item.watch.image} alt={item.watch.name} className="w-16 h-16 object-cover rounded-lg bg-slate-50" referrerPolicy="no-referrer" />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900">{item.watch.name}</p>
                          <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-bold text-slate-900">{formatPrice(item.watch.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center border-t border-gray-100 pt-6">
                    <span className="font-bold text-slate-500">Total</span>
                    <span className="text-2xl font-bold text-slate-900">{formatPrice(placedOrder.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-[100] animate-in slide-in-from-bottom-5 fade-in duration-300">
          <CheckCircle className="w-6 h-6 text-emerald-400" />
          <span className="font-medium text-lg">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
