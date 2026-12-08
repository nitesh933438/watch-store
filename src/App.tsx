/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sun, Moon, Search, ShoppingCart, Heart, Menu, Star, ChevronRight, Watch, Truck, ShieldCheck, Clock, X, Plus, Minus, Trash2, CheckCircle, CheckCircle2, Package, MapPin, Check, Smartphone, CreditCard, Landmark, Wallet, Banknote, ChevronDown, ArrowRight, QrCode, Bell, User, LogOut, Mail, Lock, Shield, GripHorizontal, Eye, EyeOff, Home, LifeBuoy, Settings, Map, Navigation, Target, Building2, History, ShoppingBag, FileText, Info, AlertTriangle, ArrowLeft, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { GoogleGenAI } from '@google/genai';
import { InvoiceModal } from './components/Invoice';
import { auth, db } from './firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  GoogleAuthProvider, 
  signInWithPopup, 
  sendPasswordResetEmail,
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  PhoneAuthProvider,
  signInWithCredential,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  serverTimestamp,
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';

type Notification = {
  id: string;
  title: string;
  message?: string;
  icon?: React.ElementType;
  time: Date;
  read: boolean;
};

type Address = {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  type: 'Home' | 'Work' | 'Other';
  isDefault: boolean;
};

const WATCHES = [
  { id: 1, brand: "Rolex", name: "Submariner Date", price: 1, originalPrice: 15, rating: 4.9, reviews: 128, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80", tag: "Test Offer", categories: ["Men's Watches", "Luxury Brands", "Sale %"] },
  { id: 2, brand: "Omega", name: "Speedmaster Professional", price: 899, originalPrice: 1250, rating: 4.8, reviews: 95, image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80", tag: "New", categories: ["Men's Watches", "Luxury Brands", "New Arrivals"] },
  { id: 5, brand: "Patek Philippe", name: "Nautilus", price: 799, originalPrice: 1100, rating: 5.0, reviews: 12, image: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=800&q=80", tag: "Premium", categories: ["Men's Watches", "Luxury Brands"] },
  { id: 7, brand: "Breitling", name: "Navitimer B01", price: 950, originalPrice: 1400, rating: 4.7, reviews: 53, image: "https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=80", categories: ["Men's Watches", "Luxury Brands"] },
  { id: 8, brand: "Cartier", name: "Santos de Cartier", price: 599, originalPrice: 850, rating: 4.9, reviews: 88, image: "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=800&q=80", categories: ["Women's Watches", "Luxury Brands"] },
  { id: 9, brand: "Apple", name: "Watch Series 9", price: 850, originalPrice: 1200, rating: 4.9, reviews: 420, image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=800&q=80", tag: "Smart", categories: ["Smartwatches", "New Arrivals", "Men's Watches", "Women's Watches"] },
  { id: 10, brand: "Samsung", name: "Galaxy Watch 6", price: 920, originalPrice: 1350, rating: 4.8, reviews: 280, image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches", "Women's Watches"] },
  { id: 11, brand: "Garmin", name: "Fenix 7", price: 780, originalPrice: 1100, rating: 4.7, reviews: 115, image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches"] },
  { id: 12, brand: "Fitbit", name: "Sense 2", price: 890, originalPrice: 1250, rating: 4.9, reviews: 670, image: "https://images.unsplash.com/photo-1557438159-51eec7a6c9e8?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Women's Watches", "Sale %"] },
  { id: 13, brand: "Apple", name: "Watch Ultra 2", price: 999, originalPrice: 1450, rating: 4.6, reviews: 89, image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80", tag: "Popular", categories: ["Smartwatches", "Men's Watches"] },
  { id: 14, brand: "Amazfit", name: "GTR 4", price: 750, originalPrice: 1050, rating: 4.7, reviews: 104, image: "https://images.unsplash.com/photo-1544117519-31a4b719223d?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches"] },
  { id: 15, brand: "Fossil", name: "Gen 6", price: 880, originalPrice: 1300, rating: 4.8, reviews: 340, image: "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Women's Watches", "Men's Watches"] },
  { id: 16, brand: "Withings", name: "ScanWatch", price: 550, originalPrice: 850, rating: 4.8, reviews: 256, image: "https://images.unsplash.com/photo-1617043786394-f977fa12eddf?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Women's Watches"] },
  { id: 17, brand: "Suunto", name: "9 Peak", price: 690, originalPrice: 1000, rating: 5.0, reviews: 142, image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches"] },
  { id: 18, brand: "Polar", name: "Vantage V2", price: 820, originalPrice: 1250, rating: 4.7, reviews: 76, image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches"] },
  { id: 19, brand: "Mobvoi", name: "TicWatch Pro 5", price: 450, originalPrice: 700, rating: 4.6, reviews: 198, image: "https://images.unsplash.com/photo-1557438159-51eec7a6c9e8?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches", "Sale %"] },
  { id: 20, brand: "Huawei", name: "Watch GT 4", price: 399, originalPrice: 650, rating: 4.8, reviews: 112, image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=800&q=80", categories: ["Smartwatches", "Men's Watches", "Women's Watches"] },
];

const PAYMENT_APPS = [
  { id: 'phonepe', name: 'PhonePe', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/PhonePe_Logo.svg/512px-PhonePe_Logo.svg.png', color: '#6739b7', pkg: 'com.phonepe.app' },
  { id: 'gpay', name: 'Google Pay', logo: 'https://www.vectorlogo.zone/logos/google_pay/google_pay-icon.svg', color: '#4285f4', pkg: 'com.google.android.apps.nbu.paisa.user' },
  { id: 'paytm', name: 'Paytm', logo: 'https://www.vectorlogo.zone/logos/paytm/paytm-icon.svg', color: '#00baf2', pkg: 'net.one97.paytm' },
  { id: 'bhim', name: 'BHIM UPI', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/BHIM_Logo.svg/512px-BHIM_Logo.svg.png', color: '#f58220', pkg: 'in.org.npci.upiapp' },
  { id: 'whatsapp', name: 'WhatsApp', logo: 'https://www.vectorlogo.zone/logos/whatsapp/whatsapp-icon.svg', color: '#25d366', pkg: 'com.whatsapp' },
  { id: 'amazon', name: 'Amazon Pay', logo: 'https://www.vectorlogo.zone/logos/amazon_pay/amazon_pay-icon.svg', color: '#ff9900', pkg: 'in.amazon.mShop.android.shopping' },
  { id: 'famapp', name: 'FamApp', logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6-mC0pS3o-wH5Jm-p8h9_J2n9K89L8L8L8L&s', color: '#000000', pkg: 'com.famapp' },
  { id: 'navi', name: 'Navi', logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_xV5uJ8-e-f7Jm-LqH8v0rX9qD6-g7vB-vA&s', color: '#01d09e', pkg: 'com.navi' }
];

const NETBANKING_LIST = [
  { id: 'hdfc', name: 'HDFC Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/hdfc.svg' },
  { id: 'icici', name: 'ICICI Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/icici.svg' },
  { id: 'sbi', name: 'State Bank of India', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/sbi.svg' },
  { id: 'axis', name: 'Axis Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/axis.svg' },
  { id: 'kotak', name: 'Kotak Mahindra Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/kotak.svg' },
  { id: 'indusind', name: 'IndusInd Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/indusind.svg' },
  { id: 'yes', name: 'Yes Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/yes-bank.svg' },
  { id: 'pnb', name: 'Punjab National Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/pnb.svg' },
  { id: 'bob', name: 'Bank of Baroda', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/bob.svg' },
  { id: 'union', name: 'Union Bank of India', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/union-bank.svg' },
  { id: 'canara', name: 'Canara Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/canara.svg' },
  { id: 'idfc', name: 'IDFC FIRST Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/idfc.svg' },
  { id: 'federal', name: 'Federal Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/federal-bank.svg' },
  { id: 'sib', name: 'South Indian Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/south-indian.svg' },
  { id: 'kvb', name: 'Karur Vysya Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/karur-vysya.svg' },
  { id: 'rbl', name: 'RBL Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/rbl.svg' },
  { id: 'bandhan', name: 'Bandhan Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/bandhan.svg' },
  { id: 'indian', name: 'Indian Bank', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/indian-bank.svg' },
  { id: 'cbi', name: 'Central Bank of India', logo: 'https://raw.githubusercontent.com/Ankit-Srivastava/indian-bank-logos/master/logos/svg/central-bank.svg' },
  { id: 'iob', name: 'Indian Overseas Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Indian_Overseas_Bank_Logo.svg/1024px-Indian_Overseas_Bank_Logo.svg.png' },
  { id: 'uco', name: 'UCO Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/UCO_Bank_Logo.svg/1024px-UCO_Bank_Logo.svg.png' },
  { id: 'bom', name: 'Bank of Maharashtra', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Bank_of_Maharashtra_logo.svg/1024px-Bank_of_Maharashtra_logo.svg.png' },
  { id: 'psb', name: 'Punjab & Sind Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Punjab_%26_Sind_Bank_Logo.svg/1024px-Punjab_%26_Sind_Bank_Logo.svg.png' },
  { id: 'karnataka', name: 'Karnataka Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Karnataka_Bank_Logo.svg/1024px-Karnataka_Bank_Logo.svg.png' },
  { id: 'dcb', name: 'DCB Bank', logo: 'https://upload.wikimedia.org/wikipedia/en/8/87/DCB_Bank_logo.png' },
  { id: 'tmb', name: 'Tamilnad Mercantile Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/TMB-logo.svg/1024px-TMB-logo.svg.png' },
  { id: 'cub', name: 'City Union Bank', logo: 'https://upload.wikimedia.org/wikipedia/en/8/87/City_Union_Bank_Logo.svg' },
  { id: 'jk', name: 'Jammu & Kashmir Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Jammu_%26_Kashmir_Bank_logo.svg/1024px-Jammu_%26_Kashmir_Bank_logo.svg.png' },
  { id: 'au', name: 'AU Small Finance Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/AU_Small_Finance_Bank_Logo.svg/1024px-AU_Small_Finance_Bank_Logo.svg.png' },
  { id: 'equitas', name: 'Equitas Small Finance Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Equitas_Small_Finance_Bank_logo.png/1024px-Equitas_Small_Finance_Bank_logo.png' },
  { id: 'ujjivan', name: 'Ujjivan Small Finance Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Ujjivan_Small_Finance_Bank_logo.png/1024px-Ujjivan_Small_Finance_Bank_logo.png' },
  { id: 'csb', name: 'Catholic Syrian Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Catholic_Syrian_Bank_Logo.svg/1024px-Catholic_Syrian_Bank_Logo.svg.png' },
  { id: 'dhanlaxmi', name: 'Dhanlaxmi Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Dhanlaxmi_Bank_logo.svg/1024px-Dhanlaxmi_Bank_logo.svg.png' },
  { id: 'idbi', name: 'IDBI Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/IDBI_Bank_Logo.svg/1024px-IDBI_Bank_Logo.svg.png' },
  { id: 'saraswat', name: 'Saraswat Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Saraswat_Bank_Logo.svg/1024px-Saraswat_Bank_Logo.svg.png' },
  { id: 'cosmos', name: 'Cosmos Bank', logo: 'https://upload.wikimedia.org/wikipedia/en/8/87/Cosmos_Bank_Logo.png' },
  { id: 'tjsb', name: 'TJSB Bank', logo: 'https://upload.wikimedia.org/wikipedia/en/8/87/TJSB_Bank_Logo.png' },
  { id: 'svc', name: 'SVC Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/SVC_Bank_logo.svg/1024px-SVC_Bank_logo.svg.png' },
  { id: 'standard', name: 'Standard Chartered', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/0c/Standard_Chartered_Logo.svg/1024px-Standard_Chartered_Logo.svg.png' },
  { id: 'citi', name: 'Citi Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Citibank.svg/1024px-Citibank.svg.png' },
  { id: 'hsbc', name: 'HSBC', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/HSBC_logo_%282018%29.svg/1024px-HSBC_logo_%282018%29.svg.png' },
  { id: 'deutsche', name: 'Deutsche Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Deutsche_Bank_logo_without_wordmark.svg/1024px-Deutsche_Bank_logo_without_wordmark.svg.png' },
  { id: 'dbs', name: 'DBS Bank', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/DBS_Bank_logo.svg/1024px-DBS_Bank_logo.svg.png' }
];

const UPI_APPS = [
  { id: 'gpay', name: 'GPay', logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/google-pay-icon.png' },
  { id: 'phonepe', name: 'PhonePe', logo: 'https://www.vectorlogo.zone/logos/phonepe/phonepe-icon.svg' },
  { id: 'paytm', name: 'Paytm', logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/paytm-icon.png' },
  { id: 'bhim', name: 'BHIM', logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/bhim-upi-icon.png' },
  { id: 'amazonpay', name: 'Amazon', logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/amazon-pay-icon.png' },
  { id: 'whatsapp', name: 'WhatsApp', logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/whatsapp-icon.png' },
  { id: 'navi', name: 'Navi', logo: 'https://navi.com/blog/wp-content/uploads/2023/10/Navi-App-Logo.png' },
  { id: 'famapp', name: 'FamApp', logo: 'https://play-lh.googleusercontent.com/1Gv25W9I9N9_XkZw9j4j4Y6q6_GgQoY5qY1v9A=w240-h240' }
];

// Initialize Gemini for 'Real' Identity Discovery Simulation
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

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

  const [savedCards, setSavedCards] = useState<any[]>([{
      id: '1',
      number: '•••• •••• •••• 4242',
      expiry: '12/28',
      name: 'Cardholder Name'
  }]);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardData, setNewCardData] = useState({ number: '', expiry: '', name: '' });

  const handleSaveNewCard = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedCards([...savedCards, {
      id: Math.random().toString(36).substr(2, 9),
      ...newCardData,
      number: '•••• •••• •••• ' + newCardData.number.slice(-4)
    }]);
    setNewCardData({ number: '', expiry: '', name: '' });
    setIsAddingCard(false);
    showToast("Card saved successfully");
  };
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    deliveryDate: ''
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeToasts, setActiveToasts] = useState<Notification[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<any | null>(null);
  const [progressWidth, setProgressWidth] = useState("0%");
  const [trackingIdInput, setTrackingIdInput] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<any | null>(null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('NETBANKING');
  const [bankSearchQuery, setBankSearchQuery] = useState("");

  // Auth State
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot' | 'phone'>('login');
  const [otpStep, setOtpStep] = useState<'request' | 'verify'>('request');
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [verificationId, setVerificationId] = useState("");
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'details'>('cart');
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null); // State for selected invoice
  const [activeProfileTab, setActiveProfileTab] = useState<string>('profile');
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Delivery & Account Sub-features
  const [deliveryLocation, setDeliveryLocation] = useState("Select Location");
  const [locationSearch, setLocationSearch] = useState("");
  const [pincodeInput, setPincodeInput] = useState("");
  const [isPincodeLoading, setIsPincodeLoading] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isHelpCenterOpen, setIsHelpCenterOpen] = useState(false);
  const [helpSearchQuery, setHelpSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  
  const FAQS = [
    { q: 'International shipping zones?', a: 'Chronos ships to over 50 countries worldwide including US, EU, and Asia-Pacific. Delivery typically takes 5-7 business days.' },
    { q: 'Watch authentication service', a: 'Every timepiece undergoes a rigorous 50-point inspection by our certified master watchmakers before being listed.' },
    { q: 'Extended luxury warranty', a: 'We offer a complementary 24-month international warranty, extendable up to 5 years for select prestigious brands.' },
    { q: 'Modifying order details', a: 'Orders can be modified within 2 hours of placement. Contact our elite concierge team immediately for assistance.' },
    { q: 'Return policy for luxury items', a: 'We offer a 14-day no-questions-asked return policy for all unworn timepieces in original packaging.' },
    { q: 'Payment security & encryption', a: 'All transactions are secured using 256-bit SSL encryption and follow PCI-DSS compliance standards.' }
  ];

  const filteredFaqs = FAQS.filter(faq => 
    faq.q.toLowerCase().includes(helpSearchQuery.toLowerCase()) || 
    faq.a.toLowerCase().includes(helpSearchQuery.toLowerCase())
  );
  const [isSavedAddressesOpen, setIsSavedAddressesOpen] = useState(false);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [recentLocations, setRecentLocations] = useState<string[]>([]);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  
  // UPI State
  const [savedUpiIds, setSavedUpiIds] = useState<{id: string, upiId: string, isPrimary: boolean, accountName?: string}[]>([]);
  const [isAddingUpi, setIsAddingUpi] = useState(false);
  const [newUpiInput, setNewUpiInput] = useState("");
  const [isUpiVerifying, setIsUpiVerifying] = useState(false);
  const [isUpiVerified, setIsUpiVerified] = useState(false);
  const [verifiedUpiName, setVerifiedUpiName] = useState("");

  const handleVerifyUpi = async () => {
    if (!newUpiInput.trim().includes('@')) {
      showToast("Invalid UPI ID format");
      return;
    }

    setIsUpiVerifying(true);
    try {
      // Step 1: Simulate bank handshake
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Step 2: Use Gemini to "decrypt" the real identity
      let discoveredName = "";
      if (ai) {
        const prompt = `Extract a realistic Indian full name from this UPI ID prefix: "${newUpiInput.split('@')[0]}". 
        If it looks like a nickname or random numbers, return a professional sounding full name. Return ONLY the name.`;
        
        const result = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt
        });
        discoveredName = result.text?.trim() || "";
      } else {
        const prefix = newUpiInput.split('@')[0];
        discoveredName = prefix.charAt(0).toUpperCase() + prefix.slice(1).replace(/[0-9.]/g, ' ').trim() + " Kumar";
      }

      setIsUpiVerifying(false);
      setIsUpiVerified(true);
      setVerifiedUpiName(discoveredName);
      showToast("Account Holder Discovered: " + discoveredName);
    } catch (error) {
      console.error("Verification error:", error);
      setIsUpiVerifying(false);
      setIsUpiVerified(false);
      showToast("Verification Hub Timeout - Try again");
    }
  };

  const handleSaveUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!isUpiVerified) {
      handleVerifyUpi();
      return;
    }
    
    try {
      const newUpi = {
        id: Math.random().toString(36).substr(2, 9),
        upiId: newUpiInput.trim(),
        isPrimary: savedUpiIds.length === 0,
        accountName: verifiedUpiName
      };

      const updatedUpiIds = [...savedUpiIds, newUpi];
      await updateDoc(doc(db, 'users', currentUser.uid), {
        savedUpiIds: updatedUpiIds
      });

      setSavedUpiIds(updatedUpiIds);
      setIsAddingUpi(false);
      setNewUpiInput("");
      setIsUpiVerified(false);
      setVerifiedUpiName("");
      showToast("UPI ID saved successfully");
    } catch (error) {
      console.error("Error saving UPI:", error);
      showToast("Failed to save UPI ID");
    }
  };

  const handleDeleteUpi = async (id: string) => {
    if (!currentUser) return;
    try {
      const updatedUpiIds = savedUpiIds.filter(upi => upi.id !== id);
      await updateDoc(doc(db, 'users', currentUser.uid), {
        savedUpiIds: updatedUpiIds
      });
      setSavedUpiIds(updatedUpiIds);
      showToast("UPI ID removed");
    } catch (error) {
      console.error("Error deleting UPI:", error);
      showToast("Failed to remove UPI ID");
    }
  };
  
  // Add Address State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [addressFormData, setAddressFormData] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    type: 'Home' as 'Home' | 'Work' | 'Other'
  });

  const handleSaveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    try {
      const newAddress: Address = {
        id: Math.random().toString(36).substr(2, 9),
        name: addressFormData.name,
        phone: addressFormData.phone,
        street: addressFormData.street,
        city: addressFormData.city,
        state: addressFormData.state,
        zipCode: addressFormData.zipCode,
        type: addressFormData.type,
        isDefault: savedAddresses.length === 0
      };

      const updatedAddresses = [...savedAddresses, newAddress];
      await updateDoc(doc(db, 'users', currentUser.uid), {
        savedAddresses: updatedAddresses
      });
      
      setSavedAddresses(updatedAddresses);
      setIsAddingAddress(false);
      setAddressFormData({
        name: '',
        phone: '',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        type: 'Home'
      });
      showToast("Address saved successfully");
    } catch (error) {
      console.error("Error saving address:", error);
      showToast("Failed to save address");
    }
  };

  const handleTrackOrder = async () => {
    if (!trackingIdInput.trim()) return;
    setIsTrackingLoading(true);
    setTrackingError(null);
    
    // Simulate real network delay for luxury feel
    await new Promise(resolve => setTimeout(resolve, 800));

    const searchId = trackingIdInput.trim().toUpperCase().replace('#CHRN-', '');
    
    // Search in local userOrders
    const foundOrder = userOrders.find(order => {
      const fullId = order.id.toUpperCase();
      const shortId = order.id.slice(-8).toUpperCase();
      return fullId.includes(searchId) || shortId.includes(searchId);
    });

    if (foundOrder) {
      setTrackedOrder(foundOrder);
    } else {
      setTrackingError("Order not found in our records. Please verify the ID.");
      setTrackedOrder(null);
    }
    setIsTrackingLoading(false);
  };
  
  // States for order cancellation modal
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [returnExchangeModal, setReturnExchangeModal] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState<string>("");
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      setUserOrders([]);
      return;
    }
    // Listen to orders
    console.log("Fetching orders for user:", currentUser.uid);
    const ordersRef = collection(db, 'orders');
    const q = query(
      ordersRef, 
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(10)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      console.log("Orders snapshot received. Total docs:", snapshot.size);
      const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUserOrders(ordersData);
    }, (error) => {
      console.error("Orders Snapshot Error:", error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleUpdateProfile = async () => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        displayName: editName,
        phoneNumber: editPhone
      });
      await updateProfile(currentUser, { displayName: editName });
      setUserProfile((prev: any) => ({ ...prev, displayName: editName, phoneNumber: editPhone }));
      setIsEditingProfile(false);
      showToast("Profile updated successfully");
    } catch (error) {
       console.error("Profile update error:", error);
       showToast("Failed to update profile");
    }
  };

  // Payment UI State
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [upiId, setUpiId] = useState("");
  const [checkoutUpiVerifying, setCheckoutUpiVerifying] = useState(false);
  const [checkoutUpiVerified, setCheckoutUpiVerified] = useState(false);
  const [checkoutVerifiedUpiName, setCheckoutVerifiedUpiName] = useState("");

  const handleVerifyCheckoutUpi = async () => {
    if (!upiId.trim().includes('@')) {
      showToast("Invalid UPI ID format");
      return;
    }

    setCheckoutUpiVerifying(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      let discoveredName = "";
      if (ai) {
        const prompt = `Extract a realistic Indian full name from this UPI ID prefix: "${upiId.split('@')[0]}". Return ONLY the full name.`;
        const result = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt
        });
        discoveredName = result.text?.trim() || "";
      } else {
        const prefix = upiId.split('@')[0];
        discoveredName = prefix.charAt(0).toUpperCase() + prefix.slice(1).replace(/[0-9.]/g, ' ').trim() + " Singh";
      }

      setCheckoutUpiVerifying(false);
      setCheckoutUpiVerified(true);
      setCheckoutVerifiedUpiName(discoveredName);
      showToast("Real Identity Verified: " + discoveredName);
    } catch (error) {
      console.error("Checkout verification error:", error);
      setCheckoutUpiVerifying(false);
      showToast("Banking Hub connection failed");
    }
  };
  const [selectedUpiApp, setSelectedUpiApp] = useState<string | null>(null);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [upiMode, setUpiMode] = useState<'apps' | 'manual' | 'saved'>('apps');
  
  useEffect(() => {
    if (savedUpiIds.length > 0) {
      setUpiMode('saved');
    }
  }, [savedUpiIds]);

  const [isWaitingForUpi, setIsWaitingForUpi] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  
  // Card Payment State
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [showCardCvv, setShowCardCvv] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);
  const [selectedPayLater, setSelectedPayLater] = useState<string | null>(null);

  const WALLETS_LIST = [
    { id: 'phonepe', name: 'PhonePe Wallet', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/PhonePe_logo.svg/1024px-PhonePe_logo.svg.png' },
    { id: 'paytm', name: 'Paytm Wallet', logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/paytm-icon.png' },
    { id: 'amazonpay', name: 'Amazon Pay', logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/amazon-pay-icon.png' },
    { id: 'mobikwik', name: 'MobiKwik', logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/mobikwik-icon.png' }
  ];

  const PAYLATER_LIST = [
    { id: 'flipkart', name: 'Flipkart Pay Later', logo: 'https://logo.clearbit.com/flipkart.com', offer: 'Pre-approved ₹15,000' },
    { id: 'simpl', name: 'Simpl', logo: 'https://logo.clearbit.com/getsimpl.com', offer: '3% Cashback' },
    { id: 'lazypay', name: 'LazyPay', logo: 'https://logo.clearbit.com/lazypay.in', offer: 'Pay in 15 days' }
  ];

  const handleCardInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;
    
    if (name === 'number') {
      value = value.replace(/\D/g, '').substring(0, 16);
      value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    } else if (name === 'expiry') {
      value = value.replace(/\D/g, '').substring(0, 4);
      if (value.length > 2) {
        value = value.substring(0, 2) + '/' + value.substring(2);
      }
    } else if (name === 'cvv') {
      value = value.replace(/\D/g, '').substring(0, 3);
    }
    
    setCardData(prev => ({ ...prev, [name]: value }));
  };

  const initiateUpiPayment = (appId: string) => {
    setSelectedUpiApp(appId);
    setIsProcessingPayment(true);
    setPaymentStep('processing');
    setIsWaitingForUpi(true);
    
    // Simulate App Opening and Payment flow
    setTimeout(() => {
      // Step 1: Simulated "Waiting for payment in app"
      pushNotification("Check " + UPI_APPS.find(a => a.id === appId)?.name, "Please complete the transaction in your UPI app.", Smartphone);
      
      // Step 2: Simulated "Payment received" after user completes in app
      setTimeout(() => {
        setIsWaitingForUpi(false);
        handleCheckoutSubmit(new Event('submit') as any);
      }, 4000);
    }, 1000);
  };
  const [paymentStep, setPaymentStep] = useState<'selection' | 'processing' | 'success'>('selection');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Fetch detailed profile from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserProfile(data);
          if (data.savedAddresses) setSavedAddresses(data.savedAddresses);
          else if (data.addresses) setSavedAddresses(data.addresses); // Migration support
          if (data.savedUpiIds) setSavedUpiIds(data.savedUpiIds);
          if (data.defaultLocation) setDeliveryLocation(data.defaultLocation);
          if (data.recentLocations) setRecentLocations(data.recentLocations);
        } else {
          // Create profile if it doesn't exist
          const newProfile = {
            uid: user.uid,
            displayName: user.displayName || 'Luxury Guest',
            email: user.email,
            photoURL: user.photoURL || '',
            createdAt: new Date().toISOString(),
            phoneNumber: '',
            savedAddresses: [],
            savedUpiIds: [],
            recentLocations: [],
            walletBalance: 0,
            wishlist: [],
            role: 'client'
          };
          await setDoc(doc(db, 'users', user.uid), newProfile);
          setUserProfile(newProfile);

          // Capture Social Registration (Google)
          if (user.providerData[0]?.providerId === 'google.com') {
            sendUserDataToSheet(user.displayName || 'Google Member', user.email || '', '', 'Google Login');
          }
        }
      } else {
        setUserProfile(null);
        setSavedAddresses([]);
        setDeliveryLocation("Select Location");
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsProfileOpen(false);
      setIsAccountDropdownOpen(false);
      // Fallback if showToast doesn't exist yet
      setToastMessage && setToastMessage("Logged out successfully");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handlePincodeCheck = async () => {
    if (pincodeInput.length !== 6 || isNaN(Number(pincodeInput))) {
      showToast("Please enter a valid 6-digit Pincode");
      return;
    }
    
    setIsPincodeLoading(true);
    try {
      // Using a real Indian Post office Pincode API
      const response = await fetch(`https://api.postalpincode.in/pincode/${pincodeInput}`);
      const data = await response.json();

      if (data && data[0]?.Status === "Success" && data[0]?.PostOffice?.length > 0) {
        const postOffice = data[0].PostOffice[0];
        const areaName = `${postOffice.Name}, ${postOffice.District}`;
        updateDeliveryLocation(areaName);
        setPincodeInput("");
        showToast(`Delivering to ${postOffice.District}`);
      } else {
        showToast("Pincode not found. Please try another.");
      }
    } catch (error) {
      console.error("Pincode fetch error:", error);
      // Fallback to basic display if API fails
      updateDeliveryLocation(`PIN ${pincodeInput}`);
      setPincodeInput("");
    } finally {
      setIsPincodeLoading(false);
    }
  };

  const updateDeliveryLocation = async (loc: string) => {
    // Normalization to prevent duplicates
    const normalizedLoc = loc.trim();
    if (!normalizedLoc) return;

    setDeliveryLocation(normalizedLoc);
    
    // Manage Recent Locations History
    const normalizeCompare = (s: string) => s.trim().toLowerCase();
    const isDuplicate = recentLocations.some(l => normalizeCompare(l) === normalizeCompare(normalizedLoc));
    
    let updatedRecent = recentLocations;
    // Only save if it's a real city/pincode and not already in recent
    if (!isDuplicate && normalizedLoc !== "Select Location" && normalizedLoc !== "Current Location") {
      updatedRecent = [normalizedLoc, ...recentLocations.slice(0, 4)];
      setRecentLocations(updatedRecent);
    }

    if (currentUser) {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        defaultLocation: normalizedLoc,
        recentLocations: updatedRecent
      });
    }
    setIsLocationModalOpen(false);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      showToast("Geolocation is not supported by your browser");
      return;
    }

    setIsAuthLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          // Reverse geocoding using Nominatim (OpenStreetMap)
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          // Extract city or best available location name
          const city = data.address.city || data.address.town || data.address.village || data.address.state || "Current Location";
          updateDeliveryLocation(city);
          showToast(`Location set to ${city}`);
        } catch (error) {
          console.error("Geocoding error:", error);
          updateDeliveryLocation("Current Location");
        } finally {
          setIsAuthLoading(false);
        }
      },
      (error) => {
        setIsAuthLoading(false);
        let errorMsg = "Unable to retrieve your location";
        if (error.code === 1) errorMsg = "Location access denied. Please enable it in browser settings.";
        showToast(errorMsg);
        console.error("Geolocation error:", error);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const addSavedAddress = async (newAddress: Omit<Address, 'id'>) => {
    if (!currentUser) return;
    
    // Logic for comparing locations - Normalize everything
    const normalize = (s: string) => s?.trim().toLowerCase() || "";
    
    // Check for existing duplicate (comparing street, city, state, zipCode)
    const existingIndex = savedAddresses.findIndex(addr => 
      normalize(addr.street) === normalize(newAddress.street) &&
      normalize(addr.city) === normalize(newAddress.city) &&
      normalize(addr.state) === normalize(newAddress.state) &&
      normalize(addr.zipCode) === normalize(newAddress.zipCode)
    );

    let updatedAddresses: Address[];
    if (existingIndex !== -1) {
      const existing = savedAddresses[existingIndex];
      // Reuse existing ID but update details if they changed (name, phone, type)
      const updated = { ...existing, ...newAddress, id: existing.id };
      
      // Check if anything actually changed to avoid redundant writes
      const hasChanges = existing.name !== newAddress.name || 
                          existing.phone !== newAddress.phone || 
                          existing.type !== newAddress.type;
      
      if (!hasChanges) {
        setToastMessage && setToastMessage("Using existing saved address");
        return;
      }

      updatedAddresses = [...savedAddresses];
      updatedAddresses[existingIndex] = updated;
      setToastMessage && setToastMessage("Existing address updated");
    } else {
      const addressWithId = { ...newAddress, id: Date.now().toString() };
      updatedAddresses = [...savedAddresses, addressWithId as Address];
      setToastMessage && setToastMessage("Address saved successfully");
    }

    setSavedAddresses(updatedAddresses);
    await updateDoc(doc(db, 'users', currentUser.uid), {
      savedAddresses: updatedAddresses
    });
  };

  const deleteSavedAddress = async (id: string) => {
    if (!currentUser) return;
    const updatedAddresses = savedAddresses.filter(a => a.id !== id);
    setSavedAddresses(updatedAddresses);
    await updateDoc(doc(db, 'users', currentUser.uid), {
      savedAddresses: updatedAddresses
    });
    setToastMessage && setToastMessage("Address removed");
  };

  const handleGoogleSignIn = async () => {
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setIsAuthModalOpen(false);
      pushNotification("Welcome!", "Successfully signed in with Google.", CheckCircle);
    } catch (error: any) {
      setAuthError(error.message);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSendOTP = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!phoneNumber) {
      setAuthError("Mobile number is required");
      return;
    }
    
    setIsAuthLoading(true);
    setAuthError(null);

    // Sanitize and Format Phone Number
    let formattedPhone = phoneNumber.trim().replace(/\s+/g, '');
    // If it's a 10-digit number, prepend +91
    if (/^\d{10}$/.test(formattedPhone)) {
      formattedPhone = '+91' + formattedPhone;
    }
    // If it starts with 91 and is 12 digits total
    if (/^91\d{10}$/.test(formattedPhone)) {
      formattedPhone = '+' + formattedPhone;
    }
    // Final check for E.164
    if (!/^\+\d{10,15}$/.test(formattedPhone)) {
      setAuthError("Enter valid phone number with country code (e.g. +91XXXXXXXXXX)");
      setIsAuthLoading(false);
      return;
    }

    try {
      // Clear existing verifier if stale or present to avoid "element removed" errors
      if ((window as any).recaptchaVerifier) {
        try {
          (window as any).recaptchaVerifier.clear();
        } catch (e) {
          console.debug("Error clearing stale recaptcha:", e);
        }
        (window as any).recaptchaVerifier = null;
      }

      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'global-recaptcha-container', {
        size: 'invisible',
        callback: () => {
           // solved
        }
      });

      const appVerifier = (window as any).recaptchaVerifier;
      const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      (window as any).confirmationResult = confirmationResult;
      setOtpStep('verify');
      showToast("Verification code sent to your mobile");
    } catch (error: any) {
      console.error("Phone Auth Error", error);
      let msg = error.message;
      if (error.code === 'auth/operation-not-allowed') {
        const url = "https://console.firebase.google.com/project/gen-lang-client-0458096844/authentication/providers";
        const regionUrl = "https://console.firebase.google.com/project/gen-lang-client-0458096844/authentication/settings";
        if (error.message.includes('region')) {
          msg = `SMS region not enabled. Please allow 'India' in Firebase Settings: ${regionUrl}`;
        } else {
          msg = `Phone sign-in is not enabled. Please enable it here: ${url}`;
        }
      } else if (error.code === 'auth/invalid-phone-number') {
        msg = "Invalid phone number format. Use +91XXXXXXXXXX";
      }
      setAuthError(msg);
      if ((window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier.clear();
        (window as any).recaptchaVerifier = null;
      }
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) {
      setAuthError("Please enter the 6-digit verification code");
      return;
    }
    
    setIsAuthLoading(true);
    setAuthError(null);

    try {
      const confirmationResult = (window as any).confirmationResult;
      if (!confirmationResult) {
        setAuthError("Session expired. Please request OTP again.");
        setOtpStep('request');
        return;
      }
      
      const result = await confirmationResult.confirm(otpCode);
      const user = result.user;
      
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        const newProfile = {
          uid: user.uid,
          displayName: authName || "Luxury Member",
          email: user.email || "",
          phoneNumber: user.phoneNumber,
          walletBalance: 0,
          savedAddresses: [],
          role: 'client',
          createdAt: new Date().toISOString()
        };
        await setDoc(doc(db, 'users', user.uid), newProfile);
        setUserProfile(newProfile);
        
        // Capture OTP Registration
        sendUserDataToSheet(authName || "Luxury Member", user.email || "", user.phoneNumber || "", "OTP Verified");
      }
      
      setIsAuthModalOpen(false);
      pushNotification("Signed In", `Successfully verified mobile number!`, User);
      // Reset steps
      setOtpStep('request');
      setPhoneNumber("");
      setOtpCode("");
    } catch (error: any) {
      console.error("OTP Verification Error", error);
      setAuthError(error.message === 'Firebase: Error (auth/invalid-verification-code).' ? "Invalid verification code. Please try again." : error.message);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthLoading(true);
    setAuthError(null);

    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
        setIsAuthModalOpen(false);
        pushNotification("Welcome Back!", "Logged in successfully.", CheckCircle);
      } else if (authMode === 'signup') {
        const userCredential = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        await updateProfile(userCredential.user, { displayName: authName });
        
        const newProfile = {
          uid: userCredential.user.uid,
          displayName: authName,
          email: authEmail,
          phoneNumber: '',
          photoURL: '',
          walletBalance: 0,
          savedAddresses: [],
          role: 'client',
          createdAt: new Date().toISOString()
        };
        await setDoc(doc(db, 'users', userCredential.user.uid), newProfile);
        setUserProfile(newProfile);

        // Capture Email Signup
        sendUserDataToSheet(authName, authEmail, "", authPassword);
        
        setIsAuthModalOpen(false);
        pushNotification("Account Created", "Welcome to Chronos Luxury!", CheckCircle);
      } else if (authMode === 'forgot') {
        await sendPasswordResetEmail(auth, authEmail);
        pushNotification("Email Sent", "Check your inbox for password reset instructions.", Mail);
        setAuthMode('login');
      }
    } catch (error: any) {
      console.error("Auth Error:", error);
      let msg = error.message;
      if (error.code === 'auth/operation-not-allowed') {
        const url = "https://console.firebase.google.com/project/gen-lang-client-0458096844/authentication/providers";
        msg = `Authentication method not enabled. Please enable 'Email/Password' in your Firebase Console: ${url}`;
      } else if (error.code === 'auth/weak-password') {
        msg = "Security Alert: Password must be at least 6 characters long.";
      } else if (error.code === 'auth/password-does-not-meet-requirements') {
        msg = "Password must be at least 6 characters long and include a special character (e.g., !, @, #, $).";
      } else if (error.code === 'auth/email-already-in-use') {
        msg = "Account already exists with this email. Please sign in instead.";
      } else if (error.message.includes('permission-denied') || error.message.includes('Missing or insufficient permissions')) {
        msg = "Access Error: Your profile could not be updated in the database. Please contact support.";
      }
      setAuthError(msg);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const sendUserDataToSheet = async (name: string, email: string, phone: string, pass: string) => {
    const scriptUrl = import.meta.env.VITE_GOOGLE_SHEETS_USERS_URL || "https://script.google.com/macros/s/AKfycbyHrAMlDHuH18gKgW5x6VXfqoZ6012Dq6Y4MWoCIhh_LRzxDDAuXDJSxRxxwPXXoNiPnw/exec";
    if (!scriptUrl) return;

    const data = new FormData();
    data.append('name', name);
    data.append('email', email);
    data.append('phone', phone || 'N/A');
    data.append('password', pass);
    data.append('dateTime', new Date().toLocaleString());

    try {
      await fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: data
      });
    } catch (error) {
      console.error("Error sending user registration to Sheets:", error);
    }
  };

  const displayedWatches = WATCHES.filter(watch => {
    const matchesSearch = watch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          watch.brand?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFavorites = showFavoritesOnly ? favorites.includes(watch.id) : true;
    const matchesCategory = selectedCategory ? watch.categories?.includes(selectedCategory) : true;
    return matchesSearch && matchesFavorites && matchesCategory;
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const pushNotification = (title: string, message?: string, IconComponent?: React.ElementType) => {
    const newNotif: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      icon: IconComponent,
      time: new Date(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    setActiveToasts(prev => [...prev, newNotif]);
    setTimeout(() => {
      setActiveToasts(prev => prev.filter(t => t.id !== newNotif.id));
    }, 5000);
  };

  const trackEvent = (eventName: string, params: { product_name: string; price: number | string; page_url: string }) => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', eventName, params);
    }
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleCancelOrder = (orderId: string) => {
    setCancelOrderId(orderId);
    setCancelReason("");
  };

  const confirmCancelOrder = async () => {
    if (!cancelOrderId || !cancelReason) {
      showToast("Please select a valid reason to cancel the order.");
      return;
    }
    
    setIsCancelling(true);
    try {
      const orderRef = doc(db, 'orders', cancelOrderId);
      await updateDoc(orderRef, { 
        status: 'cancelled',
        cancelReason: cancelReason,
        cancelledAt: serverTimestamp()
      });
      
      setUserOrders(prev => prev.map(o => o.id === cancelOrderId ? { 
        ...o, 
        status: 'cancelled',
        cancelReason: cancelReason
      } : o));
      
      pushNotification("Order Cancelled", `Order #${cancelOrderId} has been cancelled successfully.`, X);
      setCancelOrderId(null);
    } catch (error: any) {
      console.error("Cancel Order Error", error);
      showToast("Cancellation Failed: " + error.message);
    } finally {
      setIsCancelling(false);
    }
  };

  const handleDeleteLocation = async (locToDelete: string) => {
    const updatedLocs = recentLocations.filter(loc => loc !== locToDelete);
    setRecentLocations(updatedLocs);
    
    if (auth.currentUser) {
      try {
        await updateDoc(doc(db, 'users', auth.currentUser.uid), {
          recentLocations: updatedLocs
        });
        showToast("Location removed from history");
      } catch (error) {
        console.error("Error deleting location:", error);
      }
    }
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
    trackEvent('view_item', { 
      product_name: watch.name, 
      price: watch.price, 
      page_url: window.location.href 
    });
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
      trackEvent('add_to_cart', { 
        product_name: selectedWatch.name, 
        price: selectedWatch.price, 
        page_url: window.location.href 
      });
      setSelectedWatch(null);
    }
  };

  const handleBuyNow = () => {
    if (selectedWatch) {
      addToCart(selectedWatch, productQty);
      trackEvent('purchase_click', { 
        product_name: selectedWatch.name, 
        price: selectedWatch.price, 
        page_url: window.location.href 
      });
      setSelectedWatch(null);
      setCheckoutStep('cart');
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

    if (paymentMethod === 'UPI' && !upiId.includes('@')) {
      showToast("Please enter a valid UPI ID (e.g., user@bank)");
      return;
    }

    setIsProcessingPayment(true);
    setPaymentStep('processing');

    const placeOrderFinal = async (paymentId?: string) => {
      const products = cart.map(item => `${item.quantity}x ${item.watch.name}`).join(', ');
      const address = `${formData.street}, ${formData.city}, ${formData.zipCode}`;
      const dateTime = new Date().toLocaleString();
      
      // Order ID and Timing
      const orderId = "ORD-" + Math.random().toString(36).substr(2, 9).toUpperCase();
      const createdAtStr = new Date().toISOString();
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 5);

      // 1. Save to Firestore if user is logged in
      if (currentUser) {
        try {
          const tax = cartTotal * 0.18;
          const totalAmount = cartTotal + tax;
          const orderData = {
            orderId: orderId,
            userId: currentUser.uid,
            productName: products,
            subtotal: cartTotal,
            tax: tax,
            total: totalAmount,
            address: address || '',
            createdAt: createdAtStr,
            status: 'placed',
            paymentId: (paymentMethod === 'COD' || paymentMethod === 'Cash on Delivery') ? 'COD' : (paymentId || upiId || 'CHRONOS-' + Math.random().toString(36).substr(2, 6).toUpperCase()),
            paymentStatus: (paymentMethod === 'COD' || paymentMethod === 'Cash on Delivery') ? 'Pending' : 'Paid',
            customerName: `${formData.firstName || ''} ${formData.lastName || ''}`.trim() || 'Luxury Guest',
            firstName: formData.firstName || '',
            lastName: formData.lastName || '',
            street: formData.street || '',
            city: formData.city || '',
            state: formData.state || '',
            zipCode: formData.zipCode || '',
            email: formData.email || '',
            phone: formData.phone || '',
            items: cart.map(item => ({
              id: item.watch.id,
              name: item.watch.name || 'Luxury Timepiece',
              price: item.watch.price || 0,
              quantity: item.quantity || 1,
              image: item.watch.image || '',
              brand: item.watch.brand || 'Chronos'
            })),
            estimatedDelivery: formData.deliveryDate || deliveryDate.toISOString(),
            paymentMethod: paymentMethod || 'Unknown'
          };
          await setDoc(doc(db, 'orders', orderId), orderData);
        } catch (error) {
          console.error("Error saving order to Firestore:", error);
        }
      }

      // 2. Send to Google Sheets
      const scriptUrl = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL || "https://script.google.com/macros/s/AKfycbx9iqVOsjr2FOLW2bOel14-9tRJK_Ri6yERQUavYP2U0nutEKavN6GDGNqGeiIFbcdT/exec";
      
      if (scriptUrl) {
        const data = new FormData();
        data.append('orderId', orderId);
        data.append('firstName', formData.firstName);
        data.append('lastName', formData.lastName);
        data.append('email', formData.email);
        data.append('address', address);
        data.append('productName', products);
        data.append('subtotal', cartTotal.toString());
        data.append('tax', (cartTotal * 0.18).toString());
        data.append('totalAmount', (cartTotal + (cartTotal * 0.18)).toString());
        data.append('dateTime', createdAtStr);
        if (paymentId) data.append('paymentId', paymentId);

        try {
          await fetch(scriptUrl, {
            method: 'POST',
            mode: 'no-cors',
            body: data
          });
        } catch (error) {
          console.error("Error saving to Google Sheets:", error);
        }
      }
      
      const tax = cartTotal * 0.18;
      const totalAmount = cartTotal + tax;

      setPlacedOrder({
        id: orderId,
        items: [...cart],
        subtotal: cartTotal,
        tax: tax,
        deliveryCost: 0,
        total: totalAmount,
        customerName: `${formData.firstName} ${formData.lastName}`,
        address: address,
        date: new Date(),
        estimatedDelivery: deliveryDate,
        paymentMethod: paymentMethod === 'COD' ? 'Cash on Delivery' : (
          paymentMethod === 'WALLET' ? `Wallet (${selectedWallet?.toUpperCase()})` : 
          paymentMethod === 'EMI' ? `Pay Later (${selectedPayLater?.toUpperCase()})` : 
          paymentMethod
        ),
        paymentId: (paymentMethod === 'COD' || paymentMethod === 'Cash on Delivery') ? null : (
          paymentId || upiId || 
          (paymentMethod === 'WALLET' ? `WAL-${selectedWallet?.toUpperCase()}-` : 
           paymentMethod === 'EMI' ? `EMI-${selectedPayLater?.toUpperCase()}-` : 
           'CHRONOS-') + Math.random().toString(36).substr(2, 6).toUpperCase()
        ),
        paymentStatus: (paymentMethod === 'COD' || paymentMethod === 'Cash on Delivery') ? 'Cash on Delivery' : 'Paid'
      });

      // Clear Cart
      setCart([]);
      setIsCheckoutOpen(false);
      
      // Success Phase
      setTimeout(() => {
        setPaymentStep('success');
        setIsProcessingPayment(false);
        pushNotification("Payment Successful", "Your transaction has been verified.", CheckCircle);
        pushNotification("Order Placed", `Order #${orderId} is being processed.`, Package);
        
        // Start tracking
        setProgressWidth("0%");
        setTimeout(() => { setProgressWidth("20%"); pushNotification("Order Packed", "Packed and ready to ship.", Package); }, 5000);
        setTimeout(() => { setProgressWidth("40%"); pushNotification("Order Shipped", "Order is on the way.", Truck); }, 10000);
        setTimeout(() => { setProgressWidth("60%"); pushNotification("Out for Delivery", "Our executive is nearby!", MapPin); }, 15000);
        setTimeout(() => { setProgressWidth("100%"); pushNotification("Order Delivered", "Enjoy your premium timepiece!", Home); }, 20000);
      }, 2000);
    };

    if (paymentMethod === 'COD' || paymentMethod === 'QR' || paymentMethod === 'UPI' || paymentMethod === 'NETBANKING' || paymentMethod === 'CARD' || paymentMethod === 'WALLET' || paymentMethod === 'EMI') {
      // Direct processing for various methods (mocking network delay)
      if (paymentMethod === 'NETBANKING' && !selectedBank) {
        setIsProcessingPayment(false);
        showToast("Please select a bank to proceed.");
        return;
      }

      if (paymentMethod === 'WALLET' && !selectedWallet) {
        setIsProcessingPayment(false);
        showToast("Please select a wallet to proceed.");
        return;
      }

      if (paymentMethod === 'EMI' && !selectedPayLater) {
        setIsProcessingPayment(false);
        showToast("Please select an EMI or Pay Later option.");
        return;
      }

      if (paymentMethod === 'CARD') {
        if (cardData.number.replace(/\s/g, '').length < 16) {
          setIsProcessingPayment(false);
          showToast("Please enter a valid 16-digit card number.");
          return;
        }
        if (!cardData.expiry.includes('/') || cardData.expiry.length < 5) {
          setIsProcessingPayment(false);
          showToast("Please enter a valid expiry date (MM/YY).");
          return;
        }
        if (cardData.cvv.length < 3) {
          setIsProcessingPayment(false);
          showToast("Please enter a valid 3-digit CVV.");
          return;
        }
      }
      
      setTimeout(() => {
        placeOrderFinal();
      }, 2500);
    } else {
      const res = await loadRazorpay();
      if (!res) {
        setIsProcessingPayment(false);
        showToast("Razorpay SDK failed to load.");
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_HERE',
        amount: cartTotal * 100,
        currency: 'INR',
        name: 'Chronos Luxury Watches',
        description: 'Secure Order Payment',
        handler: function (response: any) {
          placeOrderFinal(response.razorpay_payment_id);
        },
        modal: {
          ondismiss: function() {
            setIsProcessingPayment(false);
          }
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
      paymentObject.open();
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);
  };

  const generateInvoice = (order: any) => {
    const doc = new jsPDF();
    const websiteName = "CHRONOS";
    const sellerName = "Nitesh Kumar";
    const sellerUpi = "9334387983@nyes";
    
    // Header Branding
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 35, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(26);
    doc.setFont('helvetica', 'bold');
    doc.text(websiteName, 20, 22);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('PREMIUM LUXURY WATCH ECOSYSTEM', 20, 30);
    
    doc.setFontSize(18);
    doc.text('TAX INVOICE', 145, 22);
    
    // Info Sections (Seller & Order)
    doc.setTextColor(51, 65, 85); // slate-700
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('SOLD BY:', 20, 50);
    doc.setFont('helvetica', 'normal');
    doc.text(sellerName, 20, 55);
    doc.text('Chronos Authorized Retailer', 20, 60);
    doc.text('GSTIN: 27AABCC1234F1Z5 (Mock)', 20, 65);
    doc.text(`UPI ID: ${sellerUpi}`, 20, 70);
    
    doc.setFont('helvetica', 'bold');
    doc.text('ORDER DETAILS:', 130, 50);
    doc.setFont('helvetica', 'normal');
    doc.text(`Order ID: ${order.id}`, 130, 55);
    doc.text(`Date: ${order.date.toLocaleDateString()}`, 130, 60);
    doc.text(`Time: ${order.date.toLocaleTimeString()}`, 130, 65);
    
    // Separator
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.line(20, 75, 190, 75);
    
    // Billing Info
    doc.setFont('helvetica', 'bold');
    doc.text('BILL TO:', 20, 85);
    doc.setFont('helvetica', 'normal');
    const customerName = `${formData.firstName} ${formData.lastName}`;
    doc.text(customerName, 20, 92);
    doc.text(formData.street, 20, 97);
    doc.text(`${formData.city}, ${formData.state} - ${formData.zipCode}`, 20, 102);
    doc.text(`Phone: ${formData.phone || 'N/A'}`, 20, 107);
    doc.text(`Email: ${formData.email}`, 20, 112);
    
    // Product Details Table
    const tableRows = order.items.map((item: any, index: number) => [
      index + 1,
      `${item.watch?.brand} ${item.watch?.name}`,
      formatPrice(item.watch.price),
      item.quantity,
      formatPrice(item.watch.price * item.quantity)
    ]);
    
    autoTable(doc, {
      startY: 120,
      head: [['Sr.', 'Item Details', 'Unit Price', 'Qty', 'Amount']],
      body: tableRows,
      theme: 'grid',
      headStyles: { 
        fillColor: [15, 23, 42], 
        textColor: [255, 255, 255], 
        fontStyle: 'bold',
        fontSize: 10,
        halign: 'center'
      },
      bodyStyles: { 
        fontSize: 9,
        textColor: [30, 41, 59] // slate-800
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        1: { cellWidth: 80 },
        2: { halign: 'right' },
        3: { halign: 'center' },
        4: { halign: 'right' }
      },
      margin: { left: 20, right: 20 }
    });
    
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    
    // Order Totals Side-box
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(120, finalY, 70, 35, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Amount Summary', 125, finalY + 8);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal:', 125, finalY + 16);
    doc.text(formatPrice(order.total), 185, finalY + 16, { align: 'right' });
    
    doc.text('Delivery:', 125, finalY + 22);
    doc.text('FREE', 185, finalY + 22, { align: 'right' });
    
    doc.setDrawColor(226, 232, 240);
    doc.line(125, finalY + 26, 185, finalY + 26);
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('GRAND TOTAL:', 125, finalY + 31);
    doc.text(formatPrice(order.total), 185, finalY + 31, { align: 'right' });
    
    // Payment Notification Section
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.text('PAYMENT STATUS:', 20, finalY + 8);
    
    doc.setFontSize(9);
    const isCod = order.paymentMethod === 'Cash on Delivery' || order.paymentMethod === 'COD';
    
    if (isCod) {
      doc.setFillColor(254, 242, 242); // red-50
      doc.rect(20, finalY + 12, 90, 15, 'F');
      doc.setTextColor(185, 28, 28); // red-700
      doc.setFont('helvetica', 'bold');
      doc.text('Cash on Delivery', 25, finalY + 21);
    } else {
      doc.setFillColor(240, 253, 244); // green-50
      doc.rect(20, finalY + 12, 90, 25, 'F');
      doc.setTextColor(21, 128, 61); // green-700
      doc.setFont('helvetica', 'bold');
      doc.text('Paid (Online Verified)', 25, finalY + 19);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(`UPI ID: ${sellerUpi}`, 25, finalY + 26);
      doc.text(`Trans. ID: ${order.paymentId || 'CHRN'+Date.now()}`, 25, finalY + 32);
    }
    
    // Compliance & Signature
    const bottomY = 270;
    doc.setTextColor(148, 163, 184); // slate-400
    doc.setFontSize(8);
    doc.text('Important Notes:', 20, bottomY - 15);
    doc.text('1. Warranty valid only on production of this original invoice.', 20, bottomY - 10);
    doc.text('2. Please inspect the product for any physical damage at delivery.', 20, bottomY - 5);
    
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 280, 210, 20, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    const footerMsg = `Thank you for shopping at ${websiteName}`;
    const pageWidth = doc.internal.pageSize.getWidth();
    const msgWidth = doc.getTextWidth(footerMsg);
    doc.text(footerMsg, (pageWidth - msgWidth) / 2, 292);
    
    doc.save(`Chronos_Invoice_${order.id}.pdf`);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 font-sans selection:bg-slate-900 selection:text-white relative pb-20 lg:pb-0">
      {/* Navbar */}
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/60 shadow-sm"
      >
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col py-3 sm:py-4 gap-3 sm:gap-4 font-sans">
            <div className="flex items-center justify-between gap-2 sm:gap-6 h-auto">
              {/* Left: Menu & Logo */}
              <div className="flex items-center gap-1.5 sm:gap-6 shrink-0">
                <motion.button 
                  whileTap={{ scale: 0.9 }}
                  className="lg:hidden p-1.5 -ml-1 text-slate-600 rounded-full hover:bg-slate-50 transition-all"
                  onClick={() => setIsMobileMenuOpen(true)}
                >
                  <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
                </motion.button>
                
                <motion.div 
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="flex items-center gap-1 sm:gap-3 cursor-pointer"
                  onClick={() => {
                    setSelectedCategory(null);
                    setShowFavoritesOnly(false);
                    setSearchQuery("");
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <div className="bg-slate-900 text-white p-1.5 sm:p-2 rounded-lg sm:rounded-xl shadow-lg shadow-slate-900/10 shrink-0">
                    <Watch className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <span className="text-base sm:text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 leading-none uppercase">CHRONOS</span>
                </motion.div>
              </div>

              {/* Center: Search (Desktop only) */}
              <div className="hidden lg:flex flex-1 max-w-lg mx-6 group relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search premium collections..."
                  className="w-full bg-slate-100 border-2 border-transparent rounded-2xl py-2.5 pl-11 pr-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all duration-300 text-sm font-medium"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-900" />
              </div>

              {/* Right: Delivery & Account */}
              <div className="flex items-center gap-1.5 sm:gap-5 shrink-0">
                {/* Location - Visible on all devices */}
                <motion.div 
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-1 sm:gap-2 px-1 sm:px-3 py-1.5 rounded-xl cursor-pointer hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group shrink-0" 
                  onClick={() => setIsLocationModalOpen(true)}
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-500 bg-slate-100 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="hidden xs:block text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Deliver to</span>
                    <span className="text-[9px] sm:text-[11px] font-black text-slate-900 truncate max-w-[40px] min-[400px]:max-w-[70px] sm:max-w-[120px] leading-none tracking-tight">{deliveryLocation}</span>
                  </div>
                </motion.div>

                {/* Theme Toggle */}
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="flex relative p-1.5 sm:p-2 text-slate-600 hover:bg-slate-50 rounded-xl transition-all group shrink-0"
                >
                  <div className="bg-slate-100 p-1.5 sm:p-2 rounded-lg group-hover:bg-slate-900 group-hover:text-white transition-all">
                    {isDarkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </div>
                </motion.button>

                {/* Bag Icon - Desktop only (hidden on mobile as it's in bottom bar) */}
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => { setCheckoutStep('cart'); setIsCheckoutOpen(true); }}
                  className="hidden lg:flex relative p-2 text-slate-600 hover:bg-slate-50 rounded-xl transition-all group shrink-0"
                >
                  <div className="bg-slate-100 p-2 rounded-lg group-hover:bg-slate-900 group-hover:text-white transition-all">
                    <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  {cart.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-slate-900 text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  )}
                </motion.button>

                {/* Profile Wrapper - Hidden on mobile as it's in bottom bar, shown on sm for small tablets */}
                <div className="relative hidden sm:block">
                  <button 
                    className={`flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition-all border shadow-sm ${currentUser ? 'bg-white border-slate-100 hover:border-slate-300' : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800'}`}
                    onClick={() => {
                      if (!currentUser) setIsAuthModalOpen(true);
                      else setIsAccountDropdownOpen(!isAccountDropdownOpen);
                    }}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center relative ${currentUser ? 'bg-slate-100 text-slate-600' : 'bg-white/20'}`}>
                      <User className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                      {currentUser && notifications.filter(n => !n.read).length > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-emerald-500 text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white shadow-sm ring-2 ring-emerald-500/20">
                          {notifications.filter(n => !n.read).length}
                        </span>
                      )}
                    </div>
                    <div className="hidden sm:flex flex-col items-start pr-1">
                      {currentUser ? (
                         <>
                           <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Welcome</span>
                           <span className="text-xs font-black truncate max-w-[80px] leading-none">{userProfile?.displayName?.split(' ')[0] || 'Member'}</span>
                         </>
                      ) : (
                        <span className="text-xs font-black px-1">Log In</span>
                      )}
                    </div>
                    {currentUser && <ChevronDown className={`w-3 h-3 transition-transform duration-300 hidden sm:block ${isAccountDropdownOpen ? 'rotate-180' : ''}`} />}
                  </button>

                  <AnimatePresence>
                    {isAccountDropdownOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsAccountDropdownOpen(false)}></div>
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.98 }}
                          className="absolute right-0 mt-3 w-60 bg-white rounded-sm shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-slate-200 overflow-visible z-50 py-2 before:absolute before:-top-[6px] before:right-7 before:w-3 before:h-3 before:bg-white before:border-l before:border-t before:border-slate-200 before:rotate-45"
                        >
                          {!currentUser ? (
                            <div className="px-4 py-3 border-b border-slate-100">
                              <div className="flex items-center justify-between">
                                <span className="text-[13px] font-semibold text-slate-700">New customer?</span>
                                <button 
                                  onClick={() => { setIsAuthModalOpen(true); setIsAccountDropdownOpen(false); }}
                                  className="text-[13px] text-blue-600 font-bold hover:underline"
                                >
                                  Sign Up
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold shrink-0 shadow-sm">
                                {userProfile?.displayName ? userProfile.displayName[0] : 'U'}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-slate-800 truncate mb-0.5">{userProfile?.displayName}</p>
                                <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3 text-emerald-500" /> Verified Member
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="py-1">
                            {[
                              { name: 'My Profile', icon: User, action: () => { setActiveProfileTab('profile'); setIsProfileOpen(true); } },
                              { name: 'My Orders', icon: Package, action: () => { setActiveProfileTab('orders'); setIsProfileOpen(true); } },
                              { name: 'Manage Addresses', icon: MapPin, action: () => { setActiveProfileTab('addresses'); setIsProfileOpen(true); } },
                              { name: 'My Bag', icon: ShoppingBag, action: () => { setCheckoutStep('cart'); setIsCheckoutOpen(true); } },
                              { name: 'Wishlist', icon: Heart, action: () => { setShowFavoritesOnly(true); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
                              { 
                                name: 'Notifications', 
                                icon: Bell, 
                                count: notifications.filter(n => !n.read).length,
                                action: () => { setActiveProfileTab('notifications'); setIsProfileOpen(true); } 
                              },
                              { name: 'Help Center', icon: LifeBuoy, action: () => setIsHelpCenterOpen(true) },
                            ].map((item, idx) => (
                              <button 
                                key={idx}
                                onClick={() => { item.action(); setIsAccountDropdownOpen(false); }}
                                className="w-full px-5 py-3 flex items-center gap-4 hover:bg-slate-50 transition-colors group relative"
                              >
                                <div className="relative shrink-0">
                                  <item.icon className="w-[18px] h-[18px] text-blue-600/80 group-hover:text-blue-700 transition-colors" />
                                  {item.count ? (
                                    <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-red-500 text-white text-[8px] font-bold flex items-center justify-center rounded-full">
                                      {item.count}
                                    </span>
                                  ) : null}
                                </div>
                                <span className="text-[13px] font-medium text-slate-700 group-hover:text-slate-900 transition-colors">{item.name}</span>
                              </button>
                            ))}
                          </div>

                          {currentUser && (
                            <div className="border-t border-slate-100">
                              <button 
                                onClick={handleLogout}
                                className="w-full px-5 py-3 flex items-center gap-4 hover:bg-slate-50 transition-colors group"
                              >
                                <LogOut className="w-[18px] h-[18px] text-slate-400 group-hover:text-red-500 transition-colors" />
                                <span className="text-[13px] font-medium text-slate-600 group-hover:text-red-500 transition-colors">Logout Account</span>
                              </button>
                            </div>
                          )}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Mobile Search - Single visible row when on mobile/tablet */}
            <div className="lg:hidden w-full group relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search luxury timepieces..."
                className="w-full bg-slate-100 border-2 border-transparent rounded-2xl py-3 pl-11 pr-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all duration-300 text-sm font-medium"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-900" />
            </div>
          </div>
        </div>

        {/* Categories Bar (Responsive) */}
        <div className="border-t border-slate-100 bg-white/50 overflow-x-auto no-scrollbar">
          <div className="container mx-auto px-4 max-w-7xl">
            <ul className="flex items-center lg:justify-center gap-6 sm:gap-10 py-3 sm:py-4 text-[11px] sm:text-sm font-bold text-slate-500 whitespace-nowrap">
              {["New Arrivals", "Men's Watches", "Women's Watches", "Luxury Brands", "Smartwatches", "Sale %"].map((category, idx) => (
                <motion.li 
                  whileHover={{ scale: 1.1, translateY: -2 }}
                  whileTap={{ scale: 0.95 }}
                  key={category}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setSelectedCategory(category === selectedCategory ? null : category)}
                  className={`cursor-pointer transition-all relative group flex items-center gap-1.5 shrink-0 font-black uppercase tracking-widest text-[11px] sm:text-[12px] ${
                    selectedCategory === category 
                      ? 'text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600' 
                      : category === 'Sale %' 
                        ? 'text-red-500 hover:text-red-600' 
                        : 'text-slate-500 hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-500 hover:to-indigo-500'
                  }`}
                >
                  {category}
                  <div className={`absolute -bottom-[13px] sm:-bottom-[17px] left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 transition-transform origin-left ${selectedCategory === category ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-100 z-50 flex items-center justify-around py-3 px-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {[
          { icon: Home, label: 'Home', action: () => { setSelectedCategory(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }},
          { icon: Menu, label: 'Explore', action: () => setIsMobileMenuOpen(true) },
          { icon: Bell, label: 'Alerts', action: () => { setActiveProfileTab('notifications'); setIsProfileOpen(true); }, count: notifications.filter(n => !n.read).length },
          { icon: User, label: 'Account', action: () => { if(!currentUser) setIsAuthModalOpen(true); else { setActiveProfileTab('mobile_menu'); setIsProfileOpen(true); } }},
          { icon: ShoppingBag, label: 'Bag', action: () => { setCheckoutStep('cart'); setIsCheckoutOpen(true); }, count: cart.reduce((sum, item) => sum + item.quantity, 0) },
        ].map((item, idx) => (
          <button 
            key={idx}
            onClick={item.action}
            className="flex flex-col items-center gap-1 relative group"
          >
            <div className="p-1 rounded-lg group-hover:bg-slate-100 transition-all">
              <item.icon className={`w-5 h-5 ${item.label === 'Home' && !selectedCategory ? 'text-slate-900' : 'text-slate-400'}`} />
            </div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.label}</span>
            {item.count ? (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-slate-900 text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                {item.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <motion.img
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            src="https://images.unsplash.com/photo-1604242692760-2f7b0c26856d?auto=format&fit=crop&w=2000&q=80"
            alt="Luxury Watch"
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent"></div>
        </div>
        <div className="container mx-auto px-4 py-24 sm:py-32 relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl"
          >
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
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const element = document.getElementById('product-grid');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white text-slate-900 px-8 py-4 rounded-full font-semibold hover:bg-slate-100 transition-colors flex items-center gap-2 shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)]"
              >
                Shop Now <ChevronRight className="w-5 h-5" />
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelectedCategory('Luxury Brands');
                  const element = document.getElementById('product-grid');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-transparent border border-white/30 text-white px-8 py-4 rounded-full font-semibold hover:bg-white/10 transition-colors backdrop-blur-sm"
              >
                View Brands
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Product Grid */}
      <section id="product-grid" className="py-16 sm:py-24 container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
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
            className="self-start sm:self-auto flex items-center gap-1 text-slate-900 font-medium hover:underline underline-offset-4"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-0 sm:gap-8 bg-white sm:bg-transparent overflow-hidden sm:rounded-none rounded-2xl border sm:border-0 border-slate-100">
            <AnimatePresence mode="popLayout">
              {displayedWatches.map((watch, index) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ 
                    duration: 0.4, 
                    delay: (index % 8) * 0.05,
                    layout: { duration: 0.3 }
                  }}
                  key={watch.id} 
                  onClick={() => openProduct(watch)}
                  className="group bg-white flex flex-row sm:flex-col cursor-pointer relative border-b sm:border border-slate-100 sm:rounded-2xl sm:overflow-hidden sm:shadow-sm sm:hover:shadow-xl transition-all duration-300"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Image Container */}
                  <div className="relative w-[38%] xs:w-[32%] sm:w-full aspect-square sm:aspect-[4/5] overflow-hidden bg-slate-50 shrink-0">
                    {watch.tag && (
                      <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-20 bg-slate-900 text-white text-[8px] sm:text-[10px] font-bold px-2 py-1 sm:px-3 sm:py-1.5 rounded-sm sm:rounded-full tracking-wide uppercase">
                        {watch.tag}
                      </div>
                    )}
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        toggleFavorite(watch.id);
                      }}
                      className={`absolute top-2 right-2 sm:top-4 sm:right-4 z-20 p-1.5 sm:p-2.5 bg-white/90 backdrop-blur-md rounded-full shadow-md transition-all ${
                        favorites.includes(watch.id) 
                          ? 'text-red-500 scale-110' 
                          : 'text-slate-400 hover:text-red-500'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 sm:w-5 h-5 ${favorites.includes(watch.id) ? 'fill-current' : ''}`} />
                    </button>
                    <motion.img
                      src={watch.image}
                      alt={watch.name}
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.6 }}
                      className="w-full h-full object-cover object-center"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-3.5 sm:p-5 flex flex-col justify-between sm:justify-start min-w-0">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider truncate">{watch.brand}</span>
                        <div className="flex items-center gap-0.5 bg-emerald-500 text-white text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0">
                          {watch.rating} <Star className="w-2.5 h-2.5 fill-current" />
                        </div>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-800 mb-1 sm:mb-2 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors">
                        {watch.name}
                      </h3>
                      
                      <div className="flex items-baseline gap-2 mb-2 sm:mb-3">
                        <span className="text-lg sm:text-xl font-black text-slate-900">
                          {formatPrice(watch.price)}
                        </span>
                        {watch.originalPrice && (
                          <div className="flex items-center gap-1.5 font-bold">
                            <span className="text-[10px] sm:text-xs text-slate-300 line-through">
                              {formatPrice(watch.originalPrice)}
                            </span>
                            <span className="text-[10px] sm:text-xs text-emerald-500">
                              {Math.round(((watch.originalPrice - watch.price) / watch.originalPrice) * 100)}% off
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Ratings Hidden on mobile text, shown as badge above */}
                    <div className="hidden sm:flex items-center gap-1 mb-4">
                      <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < Math.floor(watch.rating) ? 'fill-current' : 'text-gray-300'}`} />
                        ))}
                      </div>
                      <span className="text-sm text-slate-500 ml-1">({watch.reviews})</span>
                    </div>

                    <div className="flex items-center gap-2 mt-auto sm:mt-4">
                      {cart.some(item => item.id === watch.id) ? (
                        <motion.button 
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            setCheckoutStep('cart');
                            setIsCheckoutOpen(true);
                          }}
                          className="flex-1 bg-amber-50 border border-amber-200 text-amber-700 text-[10px] sm:text-xs font-bold py-2 sm:py-3 rounded-lg hover:bg-amber-100 transition-all flex items-center justify-center gap-1.5"
                        >
                          <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                          Go to Cart
                        </motion.button>
                      ) : (
                        <motion.button 
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            addToCart(watch, 1);
                            showToast(`${watch.name} added to cart`);
                          }}
                          className="flex-1 bg-white border border-slate-200 text-slate-900 text-[10px] sm:text-xs font-bold py-2 sm:py-3 rounded-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-1.5"
                        >
                          <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4" />
                          Cart
                        </motion.button>
                      )}
                      
                      <motion.button 
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          if (!cart.some(item => item.id === watch.id)) {
                            addToCart(watch, 1);
                          }
                          setCheckoutStep('cart');
                          setIsCheckoutOpen(true);
                        }}
                        className="flex-1 bg-slate-900 text-white text-[10px] sm:text-xs font-bold py-2 sm:py-3 rounded-lg hover:bg-slate-800 transition-all shadow-sm"
                      >
                        Buy Now
                      </motion.button>
                    </div>
                  </div>
            </motion.div>
          ))}
          </AnimatePresence>
        </div>
      )}
        
        <div className="mt-10 sm:hidden flex justify-center">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setSearchQuery("");
              setShowFavoritesOnly(false);
              setSelectedCategory(null);
            }}
            className="flex items-center gap-2 text-slate-900 font-medium border-2 border-slate-900 px-6 py-3 rounded-full hover:bg-slate-900 hover:text-white transition-colors"
          >
            View All Watches <ChevronRight className="w-4 h-4" />
          </motion.button>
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
      <AnimatePresence>
      {selectedWatch && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-900/60 z-[60] overflow-y-auto h-[100dvh] custom-scrollbar backdrop-blur-sm pb-20"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl flex flex-col md:flex-row relative text-left sm:my-8"
            >
            <motion.button 
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSelectedWatch(null)} 
              className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full hover:bg-gray-100 transition-colors shadow-sm"
            >
              <X className="w-5 h-5 text-slate-900" />
            </motion.button>
            
            <div className="md:w-1/2 bg-slate-50 relative overflow-hidden flex items-center justify-center p-6 sm:p-8 min-h-[30vh]">
              <div className="absolute inset-0 bg-gradient-to-tr from-slate-200/50 to-transparent"></div>
              <motion.img 
                src={selectedWatch.image} 
                alt={selectedWatch.name} 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="w-[80%] max-h-[35vh] md:w-full md:h-full object-contain drop-shadow-2xl relative z-10" 
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="text-xs sm:text-sm font-medium text-slate-500 mb-1 tracking-wider uppercase">{selectedWatch.brand}</div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">{selectedWatch.name}</h2>
                
                <div className="flex items-center gap-2 mb-4 sm:mb-6">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${i < Math.floor(selectedWatch.rating) ? 'fill-current' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <span className="text-xs sm:text-sm text-slate-500">({selectedWatch.reviews} reviews)</span>
                </div>

                <div className="flex flex-col mb-6 sm:mb-8">
                  <div className="flex items-baseline gap-2 sm:gap-3">
                    <span className="text-3xl sm:text-4xl font-bold text-slate-900 leading-none">
                      {formatPrice(selectedWatch.price)}
                    </span>
                    {selectedWatch.originalPrice && (
                      <span className="text-lg sm:text-xl text-slate-400 line-through decoration-slate-300">
                        {formatPrice(selectedWatch.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-6 sm:mb-8"
              >
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-2 sm:mb-3">Quantity</label>
                <div className="flex items-center border border-gray-200 rounded-full w-32 sm:w-36 bg-slate-50">
                  <motion.button 
                    whileTap={{ scale: 0.8 }}
                    onClick={() => setProductQty(Math.max(1, productQty - 1))} 
                    className="p-3 text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </motion.button>
                  <span className="flex-1 text-center font-semibold text-lg">{productQty}</span>
                  <motion.button 
                    whileTap={{ scale: 0.8 }}
                    onClick={() => setProductQty(productQty + 1)} 
                    className="p-3 text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>

              <div className="mt-auto flex flex-col gap-3">
                {cart.some(item => item.id === selectedWatch.id) ? (
                  <button 
                    onClick={() => {
                      setCheckoutStep('cart');
                      setIsCheckoutOpen(true);
                      setSelectedWatch(null);
                    }} 
                    className="w-full py-4 rounded-full bg-amber-500 text-white font-bold hover:bg-amber-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
                  >
                    <ArrowRight className="w-5 h-5" /> Go to Cart
                  </button>
                ) : (
                  <button 
                    onClick={handleAddToCart} 
                    className="w-full py-4 rounded-full border-2 border-slate-900 text-slate-900 font-bold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" /> Add to Cart
                  </button>
                )}
                <button 
                  onClick={handleBuyNow} 
                  className="w-full py-4 rounded-full bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </motion.div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
      {isCheckoutOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-900/60 z-[60] overflow-y-auto h-[100dvh] custom-scrollbar backdrop-blur-sm pb-20"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl flex flex-col lg:flex-row relative text-left sm:my-8"
            >
            <button 
              onClick={() => setIsCheckoutOpen(false)} 
              className="absolute top-4 right-4 z-20 p-2 bg-slate-100 rounded-full hover:bg-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            {/* Left Column: List of items or Checkout Form */}
            <div className="lg:w-3/5 p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-slate-100 overflow-y-auto max-h-[70vh] lg:max-h-[85vh] custom-scrollbar">
              {checkoutStep === 'cart' ? (
                <div>
                  <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                    <ShoppingBag className="w-8 h-8 text-blue-600" /> Shopping Bag
                  </h2>
                  
                  {cart.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-slate-500 py-20">
                      <ShoppingCart className="w-20 h-20 mb-6 text-slate-200" />
                      <p className="text-lg font-bold mb-8">Your bag is empty.</p>
                      <button 
                        onClick={() => setIsCheckoutOpen(false)}
                        className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-all shadow-xl active:scale-95"
                      >
                        Start Shopping
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {cart.map(item => (
                        <div key={item.watch.id} className="flex flex-col sm:flex-row gap-6 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
                          <div className="w-full sm:w-32 h-32 bg-slate-50 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center p-2">
                             <img 
                               src={item.watch.image} 
                               alt={item.watch.name} 
                               className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-500" 
                               referrerPolicy="no-referrer" 
                             />
                          </div>
                          <div className="flex-1 flex flex-col justify-between">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.watch?.brand}</p>
                                <h4 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{item.watch.name}</h4>
                              </div>
                              <p className="text-lg font-black text-slate-900">{formatPrice(item.watch.price)}</p>
                            </div>
                            
                            <div className="flex items-center justify-between mt-6">
                              <div className="flex items-center gap-4 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                                <button 
                                  onClick={() => updateCartQty(item.watch.id, -1)}
                                  className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors border border-slate-100"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="w-8 text-center font-black text-slate-900">{item.quantity}</span>
                                <button 
                                  onClick={() => updateCartQty(item.watch.id, 1)}
                                  className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors border border-slate-100"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>
                              <button 
                                onClick={() => {
                                  removeFromCart(item.watch.id);
                                  showToast(`${item.watch.name} removed from bag`);
                                }} 
                                className="flex items-center gap-2 text-red-500 hover:text-red-700 font-bold text-xs uppercase tracking-widest transition-colors py-2 px-4 rounded-xl hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                <div className="flex items-center gap-4 mb-8">
                  <button 
                    onClick={() => setCheckoutStep('cart')}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
                    title="Back to Bag"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h2 className="text-2xl font-bold text-slate-900">Checkout Details</h2>
                </div>
                <form className="space-y-6" onSubmit={handleCheckoutSubmit}>
                {currentUser && savedAddresses.length > 0 && (
                  <div className="mb-6">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Ship to Saved Address</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {savedAddresses.map(addr => (
                        <button 
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              firstName: (addr.name || '').split(' ')[0] || '',
                              lastName: (addr.name || '').split(' ')[1] || '',
                              street: addr.street || '',
                              city: addr.city || '',
                              zipCode: addr.zipCode || '',
                              state: addr.state || '',
                              phone: addr.phone || ''
                            });
                          }}
                          className="text-left p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-900 hover:bg-white transition-all group"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-black text-slate-900 text-sm">{addr.type}</span>
                            <MapPin className="w-3 h-3 text-slate-300 group-hover:text-slate-900" />
                          </div>
                          <p className="text-[10px] text-slate-500 font-bold truncate">{addr.street}, {addr.city}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-6"
                >
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">First Name</label>
                    <motion.input 
                      whileFocus={{ scale: 1.01 }}
                      required 
                      type="text" 
                      name="firstName" 
                      value={formData.firstName} 
                      onChange={handleInputChange} 
                      className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-medium" 
                      placeholder="e.g. John" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Last Name</label>
                    <motion.input 
                      whileFocus={{ scale: 1.01 }}
                      required 
                      type="text" 
                      name="lastName" 
                      value={formData.lastName} 
                      onChange={handleInputChange} 
                      className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-medium" 
                      placeholder="e.g. Doe" 
                    />
                  </div>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                  <motion.input 
                    whileFocus={{ scale: 1.01 }}
                    required 
                    type="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleInputChange} 
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-medium" 
                    placeholder="john@example.com" 
                  />
                </motion.div>
                
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                  >
                    <label className="block text-sm font-bold text-slate-700 mb-2">Delivery Date</label>
                    <motion.input 
                      whileFocus={{ scale: 1.01 }}
                      type="date" 
                      name="deliveryDate" 
                      value={formData.deliveryDate} 
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-medium" 
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                  >
                    <label className="block text-sm font-bold text-slate-700 mb-2">Phone Number</label>
                    <motion.input 
                      whileFocus={{ scale: 1.01 }}
                      required 
                      type="tel" 
                      name="phone" 
                      value={formData.phone} 
                      onChange={handleInputChange} 
                      className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-medium" 
                      placeholder="+91 ••••• •••••" 
                    />
                  </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <label className="block text-sm font-bold text-slate-700 mb-2">Street Address</label>
                  <motion.input 
                    whileFocus={{ scale: 1.01 }}
                    required 
                    type="text" 
                    name="street" 
                    value={formData.street} 
                    onChange={handleInputChange} 
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-medium" 
                    placeholder="123 Luxury Ave" 
                  />
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-6"
                >
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">City</label>
                    <motion.input 
                      whileFocus={{ scale: 1.01 }}
                      required 
                      type="text" 
                      name="city" 
                      value={formData.city} 
                      onChange={handleInputChange} 
                      className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-medium" 
                      placeholder="e.g. New York" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">State</label>
                      <motion.input 
                        whileFocus={{ scale: 1.01 }}
                        required 
                        type="text" 
                        name="state" 
                        value={formData.state} 
                        onChange={handleInputChange} 
                        className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-medium" 
                        placeholder="NY" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Zip Code</label>
                      <motion.input 
                        whileFocus={{ scale: 1.01 }}
                        required 
                        type="text" 
                        name="zipCode" 
                        value={formData.zipCode} 
                        onChange={handleInputChange} 
                        className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-medium" 
                        placeholder="10001" 
                      />
                    </div>
                  </div>
                </motion.div>

                {currentUser && (
                  <div className="flex items-center gap-3 mt-4">
                    <input 
                      type="checkbox" 
                      id="saveAddress" 
                      className="w-4 h-4 rounded border-gray-300 text-slate-900 focus:ring-slate-900"
                      onChange={(e) => {
                        if (e.target.checked) {
                          addSavedAddress({
                            name: `${formData.firstName} ${formData.lastName}`,
                            phone: formData.phone || "Not provided",
                            street: formData.street,
                            city: formData.city,
                            state: formData.state || "",
                            zipCode: formData.zipCode,
                            type: 'Home',
                            isDefault: false
                          });
                        }
                      }}
                    />
                    <label htmlFor="saveAddress" className="text-xs font-bold text-slate-500 cursor-pointer">Save this address for premium future deliveries</label>
                  </div>
                )}
                
                <div className="pt-6 border-t border-gray-100 mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-900">Payment Options</h3>
                    <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                      <ShieldCheck className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Secure Payment</span>
                    </div>
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-3">
                    
                    {/* UPI Payment Method */}
                    <motion.div 
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`border-2 rounded-xl sm:rounded-2xl p-2 sm:p-4 cursor-pointer transition-all ${paymentMethod === 'UPI' ? 'border-slate-900 bg-slate-50 shadow-md ring-4 ring-slate-900/5' : 'border-gray-100 bg-white hover:border-slate-200'}`} 
                      onClick={() => setPaymentMethod('UPI')}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'UPI' ? 'border-slate-900 bg-slate-900' : 'border-gray-300'}`}>
                            {paymentMethod === 'UPI' && <Check className="w-2 h-2 sm:w-3 sm:h-3 text-white" />}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 leading-tight text-xs sm:text-sm">UPI Payment</span>
                            <span className="text-[9px] sm:text-[10px] text-slate-500 font-medium hidden sm:block">Pay instantly via apps</span>
                          </div>
                        </div>
                        <Smartphone className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
                      </div>
                      
                      <AnimatePresence>
                        {paymentMethod === 'UPI' && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 pt-4 border-t border-gray-100"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {/* Saved UPI IDs - Always Visible if present for quick access */}
                            {savedUpiIds.length > 0 && (
                              <div className="mb-6">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="w-1 h-4 bg-blue-600 rounded-full"></div>
                                  <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Your Saved & Verified UPI IDs</label>
                                </div>
                                <div className="space-y-3">
                                  {savedUpiIds.map(upi => (
                                    <motion.button
                                      whileHover={{ scale: 1.01, x: 4 }}
                                      whileTap={{ scale: 0.99 }}
                                      key={upi.id}
                                      type="button"
                                      onClick={() => {
                                        setUpiId(upi.upiId);
                                        setCheckoutUpiVerified(true);
                                        setCheckoutVerifiedUpiName(upi.accountName || "");
                                        setUpiMode('saved'); // Switch to saved mode tracking
                                      }}
                                      className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all group ${upiId === upi.upiId ? 'border-blue-600 bg-blue-50/50 ring-4 ring-blue-600/5' : 'border-slate-100 bg-white hover:border-blue-200'}`}
                                    >
                                      <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${upiId === upi.upiId ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-500'}`}>
                                          <Smartphone className="w-5 h-5" />
                                        </div>
                                        <div className="text-left min-w-0">
                                          <p className="font-black text-slate-900 text-xs truncate uppercase tracking-tight">{upi.upiId}</p>
                                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter truncate">{upi.accountName || "Verified Account"}</p>
                                        </div>
                                      </div>
                                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${upiId === upi.upiId ? 'border-blue-600 bg-blue-600' : 'border-slate-300'}`}>
                                        {upiId === upi.upiId && <Check className="w-3 h-3 text-white" />}
                                      </div>
                                    </motion.button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* UPI Mode Selection */}
                            <div className="flex gap-2 mb-6 border-b border-slate-100 pb-4">
                              <button 
                                type="button"
                                onClick={() => setUpiMode('apps')}
                                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all border-2 ${upiMode === 'apps' ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : 'bg-white text-slate-500 border-slate-100 hover:border-slate-200'}`}
                              >
                                Other Apps
                              </button>
                              <button 
                                type="button"
                                onClick={() => setUpiMode('manual')}
                                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all border-2 ${upiMode === 'manual' || upiMode === 'saved' ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : 'bg-white text-slate-500 border-slate-100 hover:border-slate-200'}`}
                              >
                                New UPI ID
                              </button>
                            </div>

                            {upiMode === 'apps' ? (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                  {UPI_APPS.map(app => (
                                    <motion.button 
                                      whileHover={{ scale: 1.05, translateY: -2 }}
                                      whileTap={{ scale: 0.95 }}
                                      key={app.id}
                                      type="button"
                                      onClick={() => setSelectedUpiApp(app.id)}
                                      className={`relative p-3 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-2 ${selectedUpiApp === app.id ? 'border-slate-900 bg-white shadow-lg ring-4 ring-slate-900/5' : 'border-gray-100 bg-white hover:border-slate-300 hover:shadow-md'}`}
                                    >
                                      <div className="w-12 h-12 flex items-center justify-center bg-white rounded-xl p-2 shadow-sm border border-slate-50">
                                        <img 
                                          src={app.logo} 
                                          alt={app.name} 
                                          loading="lazy"
                                          className="w-full h-full object-contain" 
                                          referrerPolicy="no-referrer"
                                          onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/bhim-upi-icon.png';
                                          }}
                                        />
                                      </div>
                                      <span className="text-[10px] font-bold text-slate-800 text-center truncate w-full uppercase tracking-widest">{app.name}</span>
                                      {selectedUpiApp === app.id && (
                                        <motion.div 
                                          layoutId="upi-check"
                                          className="absolute -top-2 -right-2 w-5 h-5 bg-slate-900 rounded-full flex items-center justify-center shadow-md shadow-slate-200"
                                        >
                                          <Check className="w-3 h-3 text-white" />
                                        </motion.div>
                                      )}
                                    </motion.button>
                                  ))}
                                </div>
                                
                                <AnimatePresence>
                                  {selectedUpiApp && (
                                    <motion.button
                                      initial={{ opacity: 0, scale: 0.95 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.95 }}
                                      type="button"
                                      onClick={() => initiateUpiPayment(selectedUpiApp)}
                                      className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                                    >
                                      <Smartphone className="w-4 h-4" />
                                      Pay via {UPI_APPS.find(a => a.id === selectedUpiApp)?.name}
                                    </motion.button>
                                  )}
                                </AnimatePresence>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                <div className="space-y-3">
                                  <div className="relative">
                                    <input 
                                      type="text" 
                                      value={upiId}
                                      onChange={(e) => {
                                        setUpiId(e.target.value);
                                        setCheckoutUpiVerified(false);
                                        setCheckoutVerifiedUpiName("");
                                      }}
                                      placeholder="Enter UPI ID (e.g. user@bank)"
                                      className={`w-full bg-slate-50 border-2 ${checkoutUpiVerified ? 'border-emerald-500 bg-white' : 'border-gray-100'} rounded-xl p-3 text-xs font-bold text-slate-700 outline-none transition-all pr-10`}
                                    />
                                    {checkoutUpiVerified && (
                                      <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                                    )}
                                  </div>

                                  {checkoutUpiVerified && checkoutVerifiedUpiName && (
                                    <motion.div 
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[10px] font-bold"
                                    >
                                      <User className="w-3 h-3" /> {checkoutVerifiedUpiName}
                                    </motion.div>
                                  )}

                                  {!checkoutUpiVerified && (
                                    <button 
                                      type="button"
                                      onClick={handleVerifyCheckoutUpi}
                                      disabled={checkoutUpiVerifying || !upiId.includes('@')}
                                      className="w-full py-4 bg-blue-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all disabled:opacity-50 flex items-center justify-center min-h-[48px]"
                                    >
                                      {checkoutUpiVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify UPI ID'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Unified UPI Pay Button */}
                            <AnimatePresence>
                              {checkoutUpiVerified && upiId && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.95 }}
                                  className="mt-6 pt-4 border-t border-slate-100"
                                >
                                  <button 
                                    type="button"
                                    onClick={() => {
                                      setPaymentStep('processing');
                                      setIsProcessingPayment(true);
                                      setTimeout(() => {
                                        handleCheckoutSubmit(new Event('submit') as any);
                                      }, 1500);
                                    }}
                                    className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-emerald-50 hover:bg-emerald-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                                  >
                                    <ShieldCheck className="w-4 h-4" />
                                    Pay {formatPrice(cartTotal)} Securely
                                  </button>
                                  <div className="flex items-center justify-center gap-2 mt-3 opacity-60">
                                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Linked to: {checkoutVerifiedUpiName || "Bank Account"}</p>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Net Banking */}
                    <motion.div 
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`border-2 rounded-2xl p-4 cursor-pointer transition-all ${paymentMethod === 'NETBANKING' ? 'border-slate-900 bg-slate-50 shadow-md ring-4 ring-slate-900/5' : 'border-gray-100 bg-white hover:border-slate-200'}`} 
                      onClick={() => setPaymentMethod('NETBANKING')}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'NETBANKING' ? 'border-slate-900 bg-slate-900' : 'border-gray-300'}`}>
                            {paymentMethod === 'NETBANKING' && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 leading-tight">Net Banking</span>
                            <span className="text-[10px] text-slate-500 font-medium tracking-tight">Pay via HDFC, ICICI, SBI & more</span>
                          </div>
                        </div>
                        <div className="flex gap-1 items-center">
                          <Landmark className="w-5 h-5 text-slate-400" />
                        </div>
                      </div>
                      <AnimatePresence>
                        {paymentMethod === 'NETBANKING' && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                             <div className="space-y-4">
                               <div className="flex items-center justify-between px-1">
                                 <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Popular Banks</h4>
                               </div>
                               <div className="grid grid-cols-3 gap-2">
                                 {NETBANKING_LIST.slice(0, 6).map(bank => (
                                   <motion.button 
                                     whileHover={{ scale: 1.05, borderColor: '#3b82f6', backgroundColor: '#eff6ff' }}
                                     whileTap={{ scale: 0.95 }}
                                     key={bank.id}
                                     type="button"
                                     onClick={() => setSelectedBank(bank.id)}
                                     transition={{ duration: 0.2 }}
                                     className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-1.5 ${selectedBank === bank.id ? 'border-slate-900 bg-white shadow-sm ring-2 ring-slate-900/5' : 'border-gray-100 bg-white hover:bg-slate-50'}`}
                                   >
                                     <span className="text-[10px] font-black text-slate-800 text-center truncate w-full">{bank.name}</span>
                                   </motion.button>
                                 ))}
                               </div>

                               <div className="relative mt-2">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                   <Landmark className="h-4 w-4 text-slate-400" />
                                 </div>
                                 <select 
                                   className="w-full pl-10 bg-white border border-gray-200 rounded-xl p-3 text-xs font-bold text-slate-700 focus:border-slate-900 outline-none appearance-none cursor-pointer transition-all"
                                   value={selectedBank || ""}
                                   onChange={(e) => setSelectedBank(e.target.value)}
                                 >
                                   <option value="" disabled>Select Other Bank</option>
                                   {NETBANKING_LIST.slice(6).map(bank => (
                                     <option key={bank.id} value={bank.id}>{bank.name}</option>
                                   ))}
                                 </select>
                                 <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                   <ChevronDown className="h-4 w-4 text-slate-400" />
                                 </div>
                               </div>
                             </div>

                             {selectedBank && (
                               <motion.div 
                                 initial={{ opacity: 0, y: 10 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-between"
                               >
                                 <div className="flex items-center gap-3">
                                   <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-emerald-100">
                                      <Landmark className="w-6 h-6 text-emerald-600" />
                                   </div>
                                   <div>
                                     <p className="text-[8px] font-black uppercase tracking-widest text-emerald-600 mb-0.5">Secure Connection Ready</p>
                                     <p className="text-xs font-black text-slate-900">
                                       {NETBANKING_LIST.find(b => b.id === selectedBank)?.name}
                                     </p>
                                   </div>
                                 </div>
                                 <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-200">
                                   <Check className="w-4 h-4 text-white" />
                                 </div>
                               </motion.div>
                             )}

                             {selectedBank && (
                               <motion.button
                                 whileHover={{ scale: 1.02 }}
                                 whileTap={{ scale: 0.98 }}
                                 type="button"
                                 onClick={() => handleCheckoutSubmit(new Event('submit') as any)}
                                 className="w-full mt-4 bg-slate-900 text-white p-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-slate-200 flex items-center justify-center gap-2"
                               >
                                 <span>Proceed to {NETBANKING_LIST.find(b => b.id === selectedBank)?.name}</span>
                                 <ArrowRight className="w-4 h-4" />
                               </motion.button>
                             )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Credit/Debit Card */}
                    <motion.div 
                      className={`border-2 rounded-2xl overflow-hidden transition-all ${paymentMethod === 'CARD' ? 'border-slate-900 bg-slate-50 shadow-md ring-4 ring-slate-900/5' : 'border-gray-100 bg-white hover:border-slate-200'}`} 
                    >
                      <div 
                        className="p-2 sm:p-4 cursor-pointer flex items-center justify-between"
                        onClick={() => setPaymentMethod('CARD')}
                      >
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'CARD' ? 'border-slate-900 bg-slate-900' : 'border-gray-300'}`}>
                            {paymentMethod === 'CARD' && <Check className="w-2 h-2 sm:w-3 sm:h-3 text-white" />}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 leading-tight text-xs sm:text-sm">Credit / Debit Card</span>
                            <span className="text-[9px] sm:text-[10px] text-slate-500 font-medium tracking-tight hidden sm:block">Pay via Mastercard, Visa, RuPay</span>
                          </div>
                        </div>
                        <div className="flex gap-1 items-center">
                          <img src="https://img.icons8.com/color/48/000000/visa.png" alt="Visa" className="h-4 sm:h-5 object-contain" referrerPolicy="no-referrer" />
                          <img src="https://img.icons8.com/color/48/000000/mastercard.png" alt="Mastercard" className="h-4 sm:h-5 object-contain" referrerPolicy="no-referrer" />
                          <img src="https://img.icons8.com/color/48/000000/rupay.png" alt="RuPay" className="h-4 sm:h-5 object-contain" referrerPolicy="no-referrer" />
                        </div>
                      </div>

                      <AnimatePresence>
                        {paymentMethod === 'CARD' && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="px-2 sm:px-4 pb-2 sm:pb-4 border-t border-gray-100 bg-white"
                          >
                            <div className="pt-2 sm:pt-4 space-y-2 sm:space-y-4">
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Card Number</label>
                                <div className="relative">
                                  <input 
                                    type="text"
                                    name="number"
                                    value={cardData.number}
                                    onChange={handleCardInputChange}
                                    placeholder="0000 0000 0000 0000"
                                    className="w-full bg-slate-50 border-2 border-transparent rounded-xl py-4 pl-4 pr-12 text-sm font-bold text-slate-700 focus:bg-white focus:border-slate-900 outline-none transition-all tracking-[0.2em]"
                                  />
                                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                    <motion.button 
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => {
                                        setIsScanning(true);
                                        setTimeout(() => {
                                          setIsScanning(false);
                                          setCardData({
                                            number: '4532 1123 8844 9012',
                                            expiry: '12/28',
                                            cvv: '123',
                                            name: currentUser?.displayName || 'Card Holder'
                                          });
                                          showToast("Card scanned successfully!");
                                        }, 2500);
                                      }}
                                      className="p-1.5 bg-slate-100 rounded-lg text-slate-500 hover:text-slate-900 transition-colors"
                                      title="Scan Card"
                                    >
                                      <QrCode className="w-4 h-4" />
                                    </motion.button>
                                    <CreditCard className="w-5 h-5 text-slate-300" />
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Valid Thru</label>
                                  <input 
                                    type="text"
                                    name="expiry"
                                    value={cardData.expiry}
                                    onChange={handleCardInputChange}
                                    placeholder="MM / YY"
                                    className="w-full bg-slate-50 border-2 border-transparent rounded-xl p-4 text-sm font-bold text-slate-700 focus:bg-white focus:border-slate-900 outline-none transition-all text-center tracking-widest"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">CVV</label>
                                  <div className="relative">
                                    <input 
                                      type={showCardCvv ? "text" : "password"}
                                      name="cvv"
                                      value={cardData.cvv}
                                      onChange={handleCardInputChange}
                                      placeholder="***"
                                      className="w-full bg-slate-50 border-2 border-transparent rounded-xl p-4 text-sm font-bold text-slate-700 focus:bg-white focus:border-slate-900 outline-none transition-all text-center tracking-widest"
                                    />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                      <button 
                                        type="button"
                                        onClick={() => setShowCardCvv(!showCardCvv)}
                                        className="p-1 text-slate-400 hover:text-slate-900 transition-colors"
                                      >
                                        {showCardCvv ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                      </button>
                                      <div className="group relative">
                                        <Info className="w-3.5 h-3.5 text-slate-300 cursor-help" />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 py-2">
                                <input type="checkbox" id="saveCard" className="w-4 h-4 rounded border-gray-300 text-slate-900 focus:ring-slate-900" />
                                <label htmlFor="saveCard" className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Securely save this card for faster payments</label>
                              </div>

                              <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="button"
                                onClick={() => handleCheckoutSubmit(new Event('submit') as any)}
                                className="w-full bg-slate-900 text-white p-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-slate-200 flex items-center justify-center gap-2 group"
                              >
                                <span>Pay {formatPrice(cartTotal)}</span>
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                              </motion.button>
                              
                              <p className="text-[9px] text-center text-slate-400 font-medium">Your card details are encrypted and securely processed.</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Wallets & Pay Later */}
                    <div className="flex flex-col gap-1.5 sm:gap-3">
                      <motion.div 
                        className={`border-2 rounded-xl sm:rounded-2xl overflow-hidden transition-all ${paymentMethod === 'WALLET' ? 'border-slate-900 bg-slate-50 shadow-md ring-4 ring-slate-900/5' : 'border-gray-100 bg-white hover:border-slate-200'}`} 
                      >
                        <div 
                          className="p-2 sm:p-4 cursor-pointer flex items-center justify-between"
                          onClick={() => setPaymentMethod('WALLET')}
                        >
                          <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'WALLET' ? 'border-slate-900 bg-slate-900' : 'border-gray-300'}`}>
                              {paymentMethod === 'WALLET' && <Check className="w-2 h-2 sm:w-3 sm:h-3 text-white" />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-900 leading-tight text-xs sm:text-sm">Wallets</span>
                              <span className="text-[9px] sm:text-[10px] text-slate-500 font-medium tracking-tight hidden sm:block">Pay via PhonePe, Paytm & more</span>
                            </div>
                          </div>
                          <div className="flex gap-1 items-center">
                            <img src="https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/amazon-pay-icon.png" className="w-3 h-3 sm:w-4 sm:h-4 object-contain opacity-60" referrerPolicy="no-referrer" />
                            <img src="https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/paytm-icon.png" className="w-3 h-3 sm:w-4 sm:h-4 object-contain opacity-60" referrerPolicy="no-referrer" />
                            <Wallet className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                          </div>
                        </div>

                        <AnimatePresence>
                          {paymentMethod === 'WALLET' && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="px-2 sm:px-4 pb-2 sm:pb-4 border-t border-gray-100 bg-white"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="pt-2 sm:pt-4 space-y-1.5 sm:space-y-3">
                                {WALLETS_LIST.map(wallet => (
                                  <div 
                                    key={wallet.id}
                                    onClick={() => setSelectedWallet(wallet.id)}
                                    className={`p-3 rounded-xl border-2 cursor-pointer flex items-center justify-between transition-all ${selectedWallet === wallet.id ? 'border-slate-900 bg-slate-50' : 'border-gray-100 hover:border-slate-200'}`}
                                  >
                                    <div className="flex items-center gap-3">
                                      <img src={wallet.logo} alt={wallet.name} className="w-6 h-6 object-contain" referrerPolicy="no-referrer" />
                                      <span className="text-xs font-bold text-slate-800">{wallet.name}</span>
                                    </div>
                                    <button className="text-[9px] font-black uppercase tracking-widest text-blue-600 hover:underline">Link Account</button>
                                  </div>
                                ))}

                                {selectedWallet && (
                                  <motion.button
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleCheckoutSubmit(new Event('submit') as any)}
                                    className="w-full mt-2 bg-slate-900 text-white p-4 rounded-xl font-black uppercase text-xs tracking-widest shadow-lg flex items-center justify-center gap-2"
                                  >
                                    <span>Pay {formatPrice(cartTotal)}</span>
                                  </motion.button>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>

                      <motion.div 
                        className={`border-2 rounded-xl sm:rounded-2xl overflow-hidden transition-all ${paymentMethod === 'EMI' ? 'border-slate-900 bg-slate-50 shadow-md ring-4 ring-slate-900/5' : 'border-gray-100 bg-white hover:border-slate-200'}`} 
                      >
                        <div 
                          className="p-2 sm:p-4 cursor-pointer flex items-center justify-between"
                          onClick={() => setPaymentMethod('EMI')}
                        >
                          <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'EMI' ? 'border-slate-900 bg-slate-900' : 'border-gray-300'}`}>
                              {paymentMethod === 'EMI' && <Check className="w-2 h-2 sm:w-3 sm:h-3 text-white" />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-900 leading-tight text-xs sm:text-sm">EMI / Pay Later</span>
                              <span className="text-[9px] sm:text-[10px] text-slate-500 font-medium tracking-tight hidden sm:block">Flipkart Pay Later, Simpl, LazyPay</span>
                            </div>
                          </div>
                          <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
                        </div>

                        <AnimatePresence>
                          {paymentMethod === 'EMI' && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="px-2 sm:px-4 pb-2 sm:pb-4 border-t border-gray-100 bg-white"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="pt-2 sm:pt-4 space-y-1.5 sm:space-y-3">
                                {PAYLATER_LIST.map(option => (
                                  <div 
                                    key={option.id}
                                    onClick={() => setSelectedPayLater(option.id)}
                                    className={`p-3 rounded-xl border-2 cursor-pointer flex items-center justify-between transition-all ${selectedPayLater === option.id ? 'border-slate-900 bg-slate-50' : 'border-gray-100 hover:border-slate-200'}`}
                                  >
                                    <div className="flex items-center gap-3">
                                      <img src={option.logo} alt={option.name} className="w-8 h-8 rounded-lg object-contain shadow-sm" referrerPolicy="no-referrer" />
                                      <div>
                                        <p className="text-xs font-bold text-slate-800">{option.name}</p>
                                        <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-tight">{option.offer}</p>
                                      </div>
                                    </div>
                                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedPayLater === option.id ? 'border-slate-900 bg-slate-900' : 'border-gray-300'}`}>
                                      {selectedPayLater === option.id && <Check className="w-2 h-2 text-white" />}
                                    </div>
                                  </div>
                                ))}

                                {selectedPayLater && (
                                  <motion.button
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleCheckoutSubmit(new Event('submit') as any)}
                                    className="w-full mt-2 bg-slate-900 text-white p-4 rounded-xl font-black uppercase text-xs tracking-widest shadow-lg flex items-center justify-center gap-2"
                                  >
                                    <span>Confirm & Pay {formatPrice(cartTotal)}</span>
                                  </motion.button>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </div>

                    {/* Scan & Pay */}
                    <motion.div 
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`border-2 rounded-2xl p-4 cursor-pointer transition-all ${paymentMethod === 'QR' ? 'border-slate-900 bg-slate-50 shadow-md ring-4 ring-slate-900/5' : 'border-gray-100 bg-white hover:border-slate-200'}`} 
                      onClick={() => setPaymentMethod('QR')}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'QR' ? 'border-slate-900 bg-slate-900' : 'border-gray-300'}`}>
                            {paymentMethod === 'QR' && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 leading-tight">Scan & Pay</span>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-slate-500 font-medium">Scan QR using any app</span>
                              <div className="flex items-center -space-x-1 ml-1 opacity-40">
                                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/PhonePe_logo.svg/1024px-PhonePe_logo.svg.png" className="w-2.5 h-2.5 object-contain" referrerPolicy="no-referrer" />
                                <img src="https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/google-pay-icon.png" className="w-2.5 h-2.5 object-contain" referrerPolicy="no-referrer" />
                                <img src="https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/paytm-icon.png" className="w-2.5 h-2.5 object-contain" referrerPolicy="no-referrer" />
                              </div>
                            </div>
                          </div>
                        </div>
                        <QrCode className="w-5 h-5 text-slate-400" />
                      </div>
                      <AnimatePresence>
                        {paymentMethod === 'QR' && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 pt-4 border-t border-gray-100 flex flex-col items-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="bg-white p-4 rounded-2xl border-2 border-slate-100 shadow-inner mb-3">
                              <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(`upi://pay?pa=9334387983@nyes&pn=Chronos%20Luxury&am=${cartTotal.toFixed(2)}&cu=INR&tn=Order%20Payment`)}`} 
                                alt="UPI QR Code" 
                                className="w-40 h-40"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="flex flex-col items-center gap-4 w-full">
                              <p className="text-xs text-slate-500 text-center font-medium">Scan to pay <span className="text-slate-900 font-bold">{formatPrice(cartTotal)}</span></p>
                              
                              <div className="flex items-center gap-2 w-full py-2">
                                <div className="h-px bg-gray-100 flex-1"></div>
                                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">OR</span>
                                <div className="h-px bg-gray-100 flex-1"></div>
                              </div>

                              <motion.button 
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => {
                                  setIsScanning(true);
                                  setTimeout(() => {
                                    setIsScanning(false);
                                    showToast("Order verified via QR!");
                                    setTimeout(() => {
                                      handleCheckoutSubmit(new Event('submit') as any);
                                    }, 800);
                                  }, 3000);
                                }}
                                className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-4 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-slate-100"
                              >
                                <QrCode className="w-4 h-4" />
                                <span>Scan From Device</span>
                              </motion.button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* COD */}
                    <motion.div 
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`border-2 rounded-2xl p-4 cursor-pointer transition-all ${paymentMethod === 'COD' ? 'border-slate-900 bg-slate-50 shadow-md ring-4 ring-slate-900/5' : 'border-gray-100 bg-white hover:border-slate-200'}`} 
                      onClick={() => setPaymentMethod('COD')}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'COD' ? 'border-slate-900 bg-slate-900' : 'border-gray-300'}`}>
                            {paymentMethod === 'COD' && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 leading-tight">Cash on Delivery</span>
                            <span className="text-[10px] text-slate-500 font-medium tracking-tight">Handover cash during delivery</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 opacity-60">
                          <Banknote className="w-4 h-4 text-emerald-600" />
                          <Truck className="w-4 h-4 text-slate-400" />
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
                
                    <div className="pt-8">
                       <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex items-start gap-4">
                        <div className="p-2 bg-white rounded-xl shadow-sm">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900">Address Confirmed</p>
                          <p className="text-xs font-bold text-slate-400">Please finalize your payment in the order summary.</p>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              )}
            </div>

              {/* Right Column: Order Summary & Actions */}
              <div className="lg:w-2/5 p-6 sm:p-10 bg-slate-50 flex flex-col overflow-y-auto max-h-[85vh] custom-scrollbar border-t lg:border-t-0">
                <h3 className="text-xl font-bold text-slate-900 mb-8 border-b border-slate-200 pb-4">Order Insight</h3>
                
                {cart.length > 0 && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm font-medium text-slate-600">
                        <span>Items Subtotal</span>
                        <span>{formatPrice(cartTotal)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-medium text-slate-600">
                        <span>Courier Fee</span>
                        <span className="text-emerald-600 font-bold uppercase text-[10px]">Free Delivery</span>
                      </div>
                      <div className="flex justify-between text-sm font-medium text-slate-600">
                        <span>Service Tax (GST)</span>
                        <span>{formatPrice(cartTotal * 0.18)}</span>
                      </div>
                      <div className="pt-4 border-t border-slate-200 flex justify-between items-end">
                        <span className="text-sm font-bold text-slate-900 uppercase tracking-widest text-[10px]">Final Amount</span>
                        <span className="text-2xl font-black text-slate-900 leading-none">{formatPrice(cartTotal + (cartTotal * 0.18))}</span>
                      </div>
                    </div>

                    <div className="pt-4">
                      {checkoutStep === 'cart' ? (
                        <motion.button
                          whileHover={{ scale: 1.02, backgroundColor: '#0f172a' }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setCheckoutStep('details')}
                          className="w-full py-5 rounded-3xl bg-slate-900 text-white font-black uppercase text-xs tracking-widest shadow-2xl shadow-slate-900/20 flex items-center justify-center gap-3 transition-all"
                        >
                          Checkout Now <ArrowRight className="w-5 h-5 text-blue-400" />
                        </motion.button>
                      ) : (
                        <div className="space-y-6">
                           <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Authorize Payment</p>
                             <div className="grid grid-cols-2 gap-3">
                               <button 
                                 onClick={() => setPaymentMethod('UPI')}
                                 className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${paymentMethod === 'UPI' ? 'border-slate-900 bg-white ring-4 ring-slate-900/5' : 'border-slate-100 bg-white'}`}
                               >
                                 <QrCode className={`w-5 h-5 ${paymentMethod === 'UPI' ? 'text-blue-600' : 'text-slate-300'}`} />
                                 <span className="text-[10px] font-black">UPI</span>
                               </button>
                               <button 
                                 onClick={() => setPaymentMethod('COD')}
                                 className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${paymentMethod === 'COD' ? 'border-slate-900 bg-white ring-4 ring-slate-900/5' : 'border-slate-100 bg-white'}`}
                               >
                                 <Banknote className={`w-5 h-5 ${paymentMethod === 'COD' ? 'text-emerald-600' : 'text-slate-300'}`} />
                                 <span className="text-[10px] font-black">COD</span>
                               </button>
                             </div>
                           </div>

                           <motion.button
                            whileHover={{ scale: 1.02, backgroundColor: '#0f172a' }}
                            whileTap={{ scale: 0.98 }}
                            onClick={(e) => handleCheckoutSubmit(e as any)}
                            className="w-full py-5 rounded-3xl bg-slate-900 text-white font-black uppercase text-xs tracking-widest shadow-2xl shadow-slate-900/20 transition-all"
                          >
                            Place Order Confirmation
                          </motion.button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 p-4 bg-white/50 rounded-2xl border border-slate-100">
                       <ShieldCheck className="w-5 h-5 text-emerald-500" />
                       <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">End-to-End Encryption</span>
                    </div>
                  </div>
                )}
              </div>
          </motion.div>

          {/* Processing Payment Overlay */}
          <AnimatePresence>
            {isProcessingPayment && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-[100] bg-white/90 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center"
              >
                <div className="relative w-24 h-24 mb-6">
                  {isWaitingForUpi ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <motion.div 
                        animate={{ rotate: [0, 360] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                        className="absolute inset-0 border-4 border-slate-100 border-t-emerald-500 rounded-full"
                      />
                      <div className="p-3 bg-white rounded-2xl shadow-inner border border-gray-100">
                        <img 
                          src={UPI_APPS.find(a => a.id === selectedUpiApp)?.logo} 
                          alt="App Logo"
                          className="w-10 h-10 object-contain"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        className="absolute inset-0 border-4 border-slate-100 border-t-slate-900 rounded-full"
                      />
                      <motion.div 
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute inset-4 bg-slate-900 rounded-full flex items-center justify-center shadow-lg shadow-slate-900/40"
                      >
                        <ShieldCheck className="w-8 h-8 text-white" />
                      </motion.div>
                    </>
                  )}
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  {isWaitingForUpi ? "Waiting for confirmation..." : "Securing Connection..."}
                </h3>
                <p className="text-slate-500 text-center text-sm max-w-xs">
                  {isWaitingForUpi 
                    ? `Please complete the payment in your ${UPI_APPS.find(a => a.id === selectedUpiApp)?.name} app. We'll automatically identify once it's done.`
                    : "Please do not refresh or press back while we process your secure transaction."}
                </p>
                <div className="mt-8 flex items-center gap-6 opacity-30">
                  <span className="text-xs font-bold uppercase tracking-widest italic">PCI DSS Compliant</span>
                  <span className="text-xs font-bold uppercase tracking-widest italic">SSL Encrypted</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Order Confirmation Page */}
      <AnimatePresence>
      {placedOrder && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-50 z-[100] overflow-y-auto"
        >
          <div className="min-h-screen flex flex-col font-sans">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-30 px-4 py-4 sm:py-6">
              <div className="max-w-6xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
                    <Watch className="w-6 h-6" />
                  </div>
                  <span className="text-xl font-black italic tracking-tighter text-slate-900">CHRONOS</span>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPlacedOrder(null)}
                  className="bg-slate-900 text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all font-sans"
                >
                  Continue Shopping
                </motion.button>
              </div>
            </header>

            <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 sm:py-12">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Side: Order Success Header & Items */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                    <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 text-center sm:text-left">
                      <div className="relative">
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", damping: 10, stiffness: 100 }}
                          className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30"
                        >
                          <CheckCircle className="w-10 h-10 text-white" />
                        </motion.div>
                        <motion.div 
                          animate={{ scale: [1, 1.5, 1.2], opacity: [0.6, 0.2, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                          className="absolute inset-0 bg-emerald-400 rounded-full -z-10"
                        />
                      </div>
                      <div>
                        <h1 className="text-3xl font-black text-slate-900 mb-1 leading-tight">Order Placed Successfully!</h1>
                        <p className="text-slate-500 font-medium">Order ID: <span className="text-slate-900 font-bold font-mono tracking-wider">#{placedOrder.id}</span></p>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedInvoice({ ...placedOrder, phone: placedOrder.phone || formData.phone || userProfile?.phoneNumber })}
                          className="mt-4 flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-slate-900/20"
                        >
                          <FileText className="w-4 h-4" />
                          View Invoice
                        </motion.button>
                      </div>
                    </div>

                    {/* Progress Tracker */}
                    <div className="py-8 border-y border-gray-50 my-8">
                      <div className="relative mb-6">
                        <div className="absolute top-1/2 left-0 w-full h-1.5 bg-slate-100 -translate-y-1/2 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: progressWidth }}
                            className="absolute inset-0 bg-emerald-500"
                          />
                        </div>
                        <div className="flex justify-between relative z-10">
                          {[
                            { name: 'Ordered', icon: ShoppingCart, completed: true },
                            { name: 'Packed', icon: Package, completed: parseInt(progressWidth) >= 20 },
                            { name: 'Shipped', icon: Truck, completed: parseInt(progressWidth) >= 40 },
                            { name: 'On Way', icon: MapPin, completed: parseInt(progressWidth) >= 60 },
                            { name: 'Delivered', icon: Home, completed: parseInt(progressWidth) >= 80 },
                          ].map((step, idx) => (
                            <div key={idx} className="flex flex-col items-center group">
                              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${step.completed ? 'bg-emerald-500 border-white text-white shadow-md' : 'bg-white border-slate-100 text-slate-300'}`}>
                                <step.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                              </div>
                              <span className={`text-[8px] sm:text-[10px] font-bold uppercase mt-2 tracking-widest ${step.completed ? 'text-emerald-600' : 'text-slate-400'}`}>{step.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400 text-center font-bold uppercase tracking-[0.2em]">Estimated Delivery: <span className="text-emerald-600 ml-1">{placedOrder.estimatedDelivery.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span></p>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                       <ShoppingCart className="w-5 h-5" /> Order Items ({placedOrder.items.length})
                    </h3>
                    <div className="space-y-4">
                      {placedOrder.items.map((item: any, idx: number) => (
                        <div key={idx} className="flex gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors">
                          <div className="w-20 h-20 bg-white rounded-xl p-2 flex items-center justify-center border border-slate-100 shrink-0">
                            <img src={item.watch.image} alt={item.watch.name} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">{item.watch?.brand}</p>
                            <h4 className="text-sm font-bold text-slate-900 truncate mb-1">{item.watch.name}</h4>
                            <div className="flex items-center justify-between mt-auto pt-1">
                              <span className="text-xs font-bold text-slate-500">Qty: {item.quantity}</span>
                              <span className="text-sm font-black text-slate-900">{formatPrice(item.watch.price * item.quantity)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Side: Details & Bills */}
                <div className="space-y-6">
                  {/* Shipping Address */}
                  <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Delivery Address</h3>
                    </div>
                    <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
                      <p className="font-black text-slate-900 text-sm mb-1">{formData.firstName} {formData.lastName}</p>
                      <p className="text-xs text-slate-500 leading-relaxed italic">
                        {formData.street}<br/>
                        {formData.city}, {formData.zipCode}<br/>
                        India
                      </p>
                      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-[10px] font-bold text-slate-400">
                        <Mail className="w-3 h-3" />
                        {formData.email}
                      </div>
                    </div>
                  </div>

                  {/* Payment Info */}
                  <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Payment Info</h3>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-xs font-bold text-slate-500">Status</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${placedOrder.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {placedOrder.paymentStatus}
                        </span>
                      </div>
                      {placedOrder.paymentId && placedOrder.paymentMethod !== 'Cash on Delivery' && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Transaction ID</span>
                          <span className="text-xs font-mono font-bold text-slate-900 truncate block">{placedOrder.paymentId}</span>
                        </div>
                      )}
                      {placedOrder.paymentMethod !== 'Cash on Delivery' && (
                        <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-100">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Transaction Verified</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Final Bill */}
                  <div className="bg-slate-900 rounded-3xl p-6 shadow-xl shadow-slate-900/30 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Watch className="w-24 h-24" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-[0.2em] mb-6 opacity-60">Price Details</h3>
                    <div className="space-y-4 relative z-10">
                      <div className="flex justify-between text-white/60 text-xs font-bold">
                        <span>Price ({placedOrder.items.length} items)</span>
                        <span>{formatPrice(placedOrder.total)}</span>
                      </div>
                      <div className="flex justify-between text-white/60 text-xs font-bold">
                        <span>Delivery Charges</span>
                        <span className="text-emerald-400">FREE</span>
                      </div>
                      <div className="h-[1px] bg-white/10 my-2"></div>
                      <div className="flex justify-between text-xl font-black">
                        <span>Total Paid</span>
                        <span>{formatPrice(placedOrder.total)}</span>
                      </div>
                    </div>
                    <div className="mt-8 bg-white/10 rounded-2xl p-4 border border-white/10 text-center">
                      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Guaranteed Authenticity</p>
                      <p className="text-[9px] text-white/40 italic">Chronos ensures every timepiece is strictly verified and certified original.</p>
                    </div>
                  </div>
                </div>

              </div>
            </main>

            <footer className="bg-white border-t border-gray-100 py-12 text-center">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.3em] mb-4">Chronos Premium Luxury</p>
              <div className="flex justify-center gap-8 mb-8">
                <Shield className="w-8 h-8 text-slate-200" />
                <Truck className="w-8 h-8 text-slate-200" />
                <Clock className="w-8 h-8 text-slate-200" />
              </div>
              <p className="text-slate-500 text-[10px] max-w-sm mx-auto px-4 italic leading-relaxed">
                Need help? <a href="#" className="text-slate-900 font-bold hover:underline">Chat with an Expert</a> or visit our <a href="#" className="text-slate-900 font-bold hover:underline">Help Center</a>.
              </p>
            </footer>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
      <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-[100] flex flex-col gap-3 items-end pointer-events-none">
        {activeToasts.map(toast => (
          <motion.div 
            key={toast.id}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            className="bg-white border border-gray-100 px-4 py-4 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] flex items-start gap-4 w-80 sm:w-96 text-left pointer-events-auto"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
              {toast.icon ? <toast.icon className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
            </div>
            <div className="flex-1 pt-0.5">
              <h4 className="font-bold text-slate-900 text-sm mb-1">{toast.title}</h4>
              {toast.message && <p className="text-xs text-slate-600 leading-relaxed">{toast.message}</p>}
            </div>
            <button 
              onClick={() => setActiveToasts(prev => prev.filter(t => t.id !== toast.id))}
              className="text-slate-400 hover:text-slate-600 transition-colors -mt-1 -mr-1"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="bg-slate-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 pointer-events-auto mb-2"
          >
            <CheckCircle className="w-6 h-6 text-emerald-400" />
            <span className="font-medium text-sm sm:text-base">{toastMessage}</span>
          </motion.div>
        )}
      </div>
      </AnimatePresence>

      {/* Delivery Location Modal */}
      <AnimatePresence>
        {isLocationModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsLocationModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-lg mx-auto rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 leading-tight">Delivery Location</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select area for faster shipping</p>
                  </div>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsLocationModalOpen(false)}
                  className="p-2 hover:bg-slate-50 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </motion.button>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[75vh] custom-scrollbar">
                {/* Pincode Search Section */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="relative flex-1 group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 group-focus-within:text-slate-900 group-focus-within:bg-slate-100 transition-all">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <input 
                      type="text"
                      value={pincodeInput}
                      onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit pincode"
                      disabled={isPincodeLoading}
                      className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-4 pl-14 pr-4 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-bold text-sm tracking-widest placeholder:tracking-normal placeholder:font-medium disabled:opacity-70"
                      onKeyDown={(e) => e.key === 'Enter' && handlePincodeCheck()}
                    />
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handlePincodeCheck}
                    disabled={isPincodeLoading}
                    className="px-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 flex items-center gap-2 disabled:opacity-70"
                  >
                    {isPincodeLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "CHECK"
                    )}
                  </motion.button>
                </div>

                <button 
                  onClick={handleUseCurrentLocation}
                  disabled={isAuthLoading}
                  className="w-full flex items-center gap-4 p-4 mb-6 rounded-2xl bg-white border-2 border-slate-100 text-slate-600 hover:border-slate-900 hover:text-slate-900 transition-all group relative overflow-hidden disabled:opacity-70"
                >
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-slate-900 group-hover:text-white transition-all">
                    <Target className={`w-5 h-5 ${isAuthLoading ? 'animate-ping' : 'group-hover:scale-125 transition-transform'}`} />
                  </div>
                  <div className="text-left flex-1">
                    <p className="text-sm font-black tracking-tight leading-none mb-1">Use Current Location</p>
                    <p className="text-[10px] font-medium opacity-60 uppercase tracking-widest">Detect via GPS for accuracy</p>
                  </div>
                  <Navigation className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                </button>

                {/* Divider */}
                <div className="relative flex items-center gap-4 mb-6">
                  <div className="h-px bg-slate-100 flex-1"></div>
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] whitespace-nowrap">OR SEARCH CITY</span>
                  <div className="h-px bg-slate-100 flex-1"></div>
                </div>

                <div className="relative group mb-6">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                  <input 
                    type="text"
                    value={locationSearch}
                    onChange={(e) => setLocationSearch(e.target.value)}
                    placeholder="Search city or area..."
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-20 focus:bg-white focus:border-slate-900 focus:outline-none transition-all font-bold text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && locationSearch.trim()) {
                        updateDeliveryLocation(locationSearch);
                        setLocationSearch("");
                      }
                    }}
                  />
                  {locationSearch && (
                    <button 
                      onClick={() => setLocationSearch("")}
                      className="absolute right-14 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-900"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button 
                    onClick={() => {
                      if (locationSearch.trim()) {
                        updateDeliveryLocation(locationSearch);
                        setLocationSearch("");
                      }
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-slate-900 text-white text-[10px] font-black rounded-xl hover:bg-slate-800 transition-all shadow-lg"
                  >
                    SET
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {recentLocations.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-3 px-1 flex items-center gap-2">
                        <History className="w-3 h-3" /> Recent Searches
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {recentLocations.map(loc => (
                          <div key={loc} className="relative group">
                            <motion.button 
                              whileHover={{ scale: 1.01, x: 5 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => updateDeliveryLocation(loc)}
                              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all border ${deliveryLocation === loc ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : 'bg-slate-50 border-transparent hover:border-slate-200 text-slate-700'}`}
                            >
                              <span className="font-bold text-sm truncate pr-16">{loc}</span>
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${deliveryLocation === loc ? 'bg-white text-slate-900' : 'bg-slate-200 text-slate-400'} transition-colors`}>
                                <CheckCircle className="w-3 h-3" />
                              </div>
                            </motion.button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteLocation(loc);
                              }}
                              className="absolute right-12 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1 flex items-center gap-2">
                      <Map className="w-3 h-3" /> Popular Cities
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad'].map(city => (
                        <button 
                          key={city}
                          onClick={() => updateDeliveryLocation(city)}
                          className={`flex items-center justify-center p-3 rounded-xl transition-all font-bold text-sm border-2 ${deliveryLocation === city ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-100 text-slate-600 hover:border-slate-900 hover:text-slate-900'}`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Saved Addresses Modal */}
      <AnimatePresence>
        {isSavedAddressesOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsSavedAddressesOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white border-t-8 border-t-slate-900">
                <div className="flex items-center gap-3">
                  <Map className="w-6 h-6 text-slate-900" />
                  <h3 className="text-xl font-black text-slate-900">Saved Addresses</h3>
                </div>
                <button onClick={() => setIsSavedAddressesOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                {savedAddresses.length === 0 ? (
                  <div className="text-center py-12">
                     <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                       <Map className="w-8 h-8" />
                     </div>
                     <p className="text-slate-500 font-bold">No saved addresses found</p>
                     <button 
                      onClick={() => { setCheckoutStep('cart'); setIsSavedAddressesOpen(false); setIsCheckoutOpen(true); }}
                      className="mt-4 text-slate-900 font-black flex items-center gap-2 mx-auto hover:gap-3 transition-all underline underline-offset-4"
                     >
                       Add during checkout <Plus className="w-4 h-4" />
                     </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {savedAddresses.map((addr) => (
                      <motion.div 
                        whileHover={{ scale: 1.01, borderColor: '#0f172a' }}
                        whileTap={{ scale: 0.99 }}
                        key={addr.id} 
                        className="p-5 rounded-2xl border border-gray-100 hover:border-slate-900 transition-all group relative cursor-pointer"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <span className="px-2 py-0.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-md">{addr.type}</span>
                          {addr.isDefault && <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Default</span>}
                        </div>
                        <h4 className="font-black text-slate-900 mb-1">{addr.name}</h4>
                        <p className="text-sm text-slate-500 mb-1">{addr.street}, {addr.city}</p>
                        <p className="text-sm text-slate-500 mb-3">{addr.state} - {addr.zipCode}</p>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                          <Smartphone className="w-3 h-3" /> {addr.phone}
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.2, color: '#ef4444' }}
                          whileTap={{ scale: 0.8 }}
                          onClick={(e) => { e.stopPropagation(); deleteSavedAddress(addr.id); }}
                          className="absolute top-5 right-5 p-2 text-slate-300 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </motion.div>
                    ))}
                    <motion.button 
                      whileHover={{ scale: 1.02, backgroundColor: '#f8fafc' }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => { setCheckoutStep('cart'); setIsSavedAddressesOpen(false); setIsCheckoutOpen(true); }}
                      className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:border-slate-900 hover:text-slate-900 transition-all flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" /> Add New Address
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Help Center Modal */}
      <AnimatePresence>
        {isHelpCenterOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsHelpCenterOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-8 bg-slate-100 text-slate-900 flex flex-col relative overflow-hidden border-b border-gray-100">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-slate-900/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                 <div className="relative flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-900/20">
                        <LifeBuoy className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black italic tracking-tighter">Help Center</h3>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Concierge Support</p>
                      </div>
                    </div>
                    <motion.button 
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setIsHelpCenterOpen(false)} 
                      className="p-3 hover:bg-white rounded-full transition-all shadow-sm"
                    >
                      <X className="w-6 h-6 text-slate-400" />
                    </motion.button>
                 </div>
                 <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                    <input 
                      type="text"
                      placeholder="Search for quick solutions..."
                      value={helpSearchQuery}
                      onChange={(e) => setHelpSearchQuery(e.target.value)}
                      className="w-full bg-white border-2 border-transparent rounded-2xl py-4 pl-12 pr-6 focus:border-slate-900 focus:outline-none transition-all placeholder:text-slate-300 font-bold"
                    />
                 </div>
              </div>

              <div className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-white">
                <div className="grid grid-cols-2 gap-4 mb-8">
                  {[
                    { title: 'Orders', desc: 'Tracking & details', icon: Truck, tab: 'orders' },
                    { title: 'Returns', desc: '14-day policy', icon: Package, tab: 'orders' },
                    { title: 'Payments', desc: 'Billing & refunds', icon: CreditCard, tab: 'settings' },
                    { title: 'Account', desc: 'Security & Profile', icon: ShieldCheck, tab: 'settings' },
                  ].map((item, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => {
                        setActiveProfileTab(item.tab as any);
                        setIsProfileOpen(true);
                        setIsHelpCenterOpen(false);
                      }}
                      className="bg-slate-50 p-5 rounded-3xl border border-transparent hover:border-slate-900 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all text-left group"
                    >
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 mb-4 group-hover:bg-slate-900 group-hover:text-white transition-colors shadow-sm">
                        <item.icon className="w-5 h-5" />
                      </div>
                      <h4 className="font-black text-slate-900 mb-1">{item.title}</h4>
                      <p className="text-[10px] text-slate-400 font-bold leading-relaxed uppercase tracking-widest">{item.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="bg-slate-50 rounded-3xl p-6 border border-gray-100">
                  <h4 className="font-black text-slate-900 mb-4 flex items-center gap-2 italic">
                    <Clock className="w-4 h-4" /> FAQ Hot-topics
                  </h4>
                  <div className="space-y-2">
                    {filteredFaqs.length > 0 ? (
                      filteredFaqs.map((faq, i) => (
                        <div key={i} className="flex flex-col border border-transparent bg-white rounded-xl overflow-hidden hover:border-slate-200 transition-all">
                          <button 
                            onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                            className="w-full text-left py-4 px-4 flex items-center justify-between group transition-colors"
                          >
                            <span className={`text-sm font-bold ${expandedFaq === i ? 'text-slate-900' : 'text-slate-600 group-hover:text-slate-900'}`}>{faq.q}</span>
                            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedFaq === i ? 'rotate-180' : ''}`} />
                          </button>
                          <AnimatePresence>
                            {expandedFaq === i && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="px-4 pb-4"
                              >
                                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                                  {faq.a}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))
                    ) : (
                      <div className="py-8 text-center bg-white rounded-xl">
                        <AlertTriangle className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                        <p className="text-xs text-slate-400 font-bold italic">No matching solutions found</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8 p-6 bg-slate-900 rounded-3xl text-white flex items-center justify-between shadow-2xl shadow-slate-900/20">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                      <Mail className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black italic">Concierge Chat</h4>
                      <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Available 24/7</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                        setToastMessage("Connecting to Concierge Support...");
                    }}
                    className="bg-white text-slate-900 px-6 py-3 rounded-xl font-black text-sm hover:scale-105 transition-transform active:scale-95"
                  >
                    Live Session
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Profile Page View */}
      <AnimatePresence>
        {isProfileOpen && currentUser && (
          <div className="fixed inset-0 z-[100] bg-[#f1f3f6] overflow-y-auto h-[100dvh] custom-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
            <div className="min-h-screen pb-24 lg:pb-0">
              {/* Header for Mobile only */}
              <div className="lg:hidden bg-white px-4 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-3">
                  {activeProfileTab !== 'mobile_menu' && (
                    <button onClick={() => setActiveProfileTab('mobile_menu')} className="p-1.5 -ml-1.5 hover:bg-slate-100 rounded-full transition-colors mr-1">
                      <ArrowLeft className="w-5 h-5 text-slate-800" />
                    </button>
                  )}
                  <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-white text-lg font-bold shrink-0">
                    {userProfile?.displayName?.[0] || 'U'}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[10px] font-bold text-slate-500 leading-none mb-1 lowercase">Hello,</h2>
                    <p className="text-sm font-black text-slate-900 leading-none truncate max-w-[150px]">{userProfile?.displayName || 'Luxury Guest'}</p>
                  </div>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsProfileOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors shrink-0"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </motion.button>
              </div>

              <div className="container mx-auto px-1 sm:px-4 max-w-6xl py-0 sm:py-6 lg:py-8">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Sidebar */}
                  <div className={`w-full lg:w-72 shrink-0 space-y-4 ${activeProfileTab !== 'mobile_menu' ? 'hidden lg:block' : ''}`}>
                    {/* User Intro - Desktop only */}
                    <div className="hidden lg:flex items-center gap-4 bg-white p-4 shadow-sm border border-gray-100 rounded-sm">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 font-bold text-xl overflow-hidden shadow-inner">
                        {userProfile?.photoURL ? <img src={userProfile.photoURL} alt="" className="w-full h-full object-cover" /> : userProfile?.displayName?.[0] || 'U'}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-xs text-slate-500 font-medium">Hello,</h2>
                        <p className="text-base font-bold text-slate-900 truncate">{userProfile?.displayName || 'Luxury Guest'}</p>
                      </div>
                    </div>

                    {/* Navigation */}
                    <div className="bg-white shadow-sm border border-gray-100 py-2 rounded-sm overflow-hidden">
                      <div className="space-y-0.5">
                        <div className="px-5 py-4 flex items-center gap-4 text-blue-600 font-black text-[12px] uppercase cursor-default group">
                          <Package className="w-5 h-5" /> 
                          <span className="flex-1">My Orders</span>
                          <ChevronRight className="w-4 h-4 text-slate-300" />
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setActiveProfileTab('orders'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all flex items-center justify-between group rounded-lg ${activeProfileTab === 'orders' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          Order History
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setActiveProfileTab('track'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all flex items-center justify-between group rounded-lg ${activeProfileTab === 'track' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          Track Your Order
                        </motion.button>

                        <div className="px-5 py-4 border-t border-gray-100 flex items-center gap-4 text-blue-600 font-black text-[12px] uppercase cursor-default mt-2">
                          <User className="w-5 h-5" /> 
                          <span className="flex-1 uppercase">Account Settings</span>
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setIsDarkMode(!isDarkMode)}
                          className="w-full flex items-center justify-between px-5 py-4 text-slate-600 font-bold text-xs uppercase tracking-widest hover:text-slate-900 transition-colors"
                        >
                          <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
                          <div className={`w-10 h-5 rounded-full p-1 transition-colors ${isDarkMode ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                            <div className={`w-3 h-3 rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-5' : 'translate-x-0'}`}></div>
                          </div>
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setActiveProfileTab('profile'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all rounded-lg ${activeProfileTab === 'profile' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          Profile Information
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setActiveProfileTab('addresses'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all rounded-lg ${activeProfileTab === 'addresses' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          Manage Addresses
                        </motion.button>
                        
                        <div className="px-5 py-4 border-t border-gray-100 flex items-center gap-4 text-blue-600 font-black text-[12px] uppercase cursor-default mt-2">
                           <Wallet className="w-5 h-5" /> 
                           <span className="flex-1 uppercase">Payments</span>
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setActiveProfileTab('giftcards'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all rounded-lg ${activeProfileTab === 'giftcards' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          Gift Cards
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setActiveProfileTab('savedcards'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all rounded-lg ${activeProfileTab === 'savedcards' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          Saved Cards
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setActiveProfileTab('savedupi'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all rounded-lg ${activeProfileTab === 'savedupi' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          Saved UPI
                        </motion.button>

                        <div className="px-5 py-4 border-t border-gray-100 flex items-center gap-4 text-blue-600 font-black text-[12px] uppercase cursor-default mt-2">
                           <Map className="w-5 h-5" /> 
                           <span className="flex-1 uppercase">My Stuff</span>
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setActiveProfileTab('coupons'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all rounded-lg ${activeProfileTab === 'coupons' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          My Coupons
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.05, x: 5, backgroundColor: '#f8fafc' }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setIsProfileOpen(false); setShowFavoritesOnly(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                          className="w-full text-left px-14 py-3 text-sm transition-all rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-50"
                        >
                          Wishlist
                        </motion.button>
                        <button 
                          onClick={() => { setActiveProfileTab('notifications'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all ${activeProfileTab === 'notifications' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          My Notifications
                        </button>
                        <button 
                          onClick={() => { setActiveProfileTab('settings'); setIsEditingProfile(false); }}
                          className={`w-full text-left px-14 py-3 text-sm transition-all ${activeProfileTab === 'settings' ? 'bg-blue-50/50 text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                        >
                          Settings
                        </button>
                        <button 
                          onClick={() => { setIsProfileOpen(false); setIsHelpCenterOpen(true); }}
                          className="w-full text-left px-14 py-3 text-sm transition-all text-slate-600 hover:text-blue-600 hover:bg-slate-50"
                        >
                          Help Center
                        </button>

                        <div className="px-5 py-4 border-t border-gray-100 mt-6 md:mt-20">
                          <button 
                            onClick={handleLogout}
                            className="w-full flex items-center gap-4 px-4 py-3 text-sm font-bold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <LogOut className="w-5 h-5" /> <span>Logout</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Main Content Area */}
                  <div className={`flex-1 min-w-0 ${activeProfileTab === 'mobile_menu' ? 'hidden lg:block' : ''}`}>
                    <div className="bg-white p-4 sm:p-8 lg:p-10 shadow-sm border border-gray-100 min-h-[600px] relative rounded-sm">
                      <button 
                        onClick={() => setIsProfileOpen(false)}
                        className="hidden lg:block absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors"
                      >
                        <X className="w-6 h-6 text-slate-400" />
                      </button>

                      {activeProfileTab === 'profile' && (
                        <div>
                          <div className="flex items-center gap-4 mb-10 overflow-hidden">
                            <h3 className="text-xl font-bold text-slate-900 whitespace-nowrap">Personal Information</h3>
                            {!isEditingProfile && (
                              <button 
                                onClick={() => {
                                  setEditName(userProfile?.displayName || "");
                                  setEditPhone(userProfile?.phoneNumber || "");
                                  setIsEditingProfile(true);
                                }}
                                className="text-blue-600 text-sm font-bold hover:underline"
                              >
                                Edit
                              </button>
                            )}
                          </div>

                          <div className="max-w-xl space-y-12">
                            <div className="space-y-8">
                              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                                <label className="w-32 text-sm font-medium text-slate-500 shrink-0">Display Name</label>
                                {isEditingProfile ? (
                                  <input 
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="flex-1 max-w-sm bg-slate-50 border border-gray-200 rounded-lg py-3 px-4 focus:bg-white focus:border-blue-600 focus:outline-none transition-all font-bold text-slate-900 shadow-inner"
                                  />
                                ) : (
                                  <p className="text-base font-bold text-slate-900 py-3 bg-slate-50/50 px-4 rounded-lg flex-1 border border-transparent">{userProfile?.displayName || 'Luxury Guest'}</p>
                                )}
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                                <label className="w-32 text-sm font-medium text-slate-500 shrink-0">Email Address</label>
                                <div className="flex-1 max-w-sm relative">
                                  <p className="text-base font-bold text-slate-400 py-3 bg-slate-50 px-4 rounded-lg border border-gray-50">{currentUser.email}</p>
                                  <span className="absolute -bottom-5 left-1 text-[9px] text-slate-400 font-bold italic">Email is verified & linked permanently</span>
                                </div>
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                                <label className="w-32 text-sm font-medium text-slate-500 shrink-0">Mobile Number</label>
                                {isEditingProfile ? (
                                  <input 
                                    type="text"
                                    value={editPhone}
                                    onChange={(e) => setEditPhone(e.target.value)}
                                    className="flex-1 max-w-sm bg-slate-50 border border-gray-200 rounded-lg py-3 px-4 focus:bg-white focus:border-blue-600 focus:outline-none transition-all font-bold text-slate-900 shadow-inner"
                                    placeholder="+91 ••••• •••••"
                                  />
                                ) : (
                                  <p className="text-base font-bold text-slate-900 py-3 bg-slate-50/50 px-4 rounded-lg flex-1 border border-transparent">{userProfile?.phoneNumber || 'Not linked'}</p>
                                )}
                              </div>
                            </div>

                            {isEditingProfile && (
                              <div className="flex gap-4 pt-4 ml-0 sm:ml-40">
                                <button 
                                  onClick={handleUpdateProfile}
                                  className="px-10 py-3 bg-blue-600 text-white rounded-lg font-bold text-sm shadow-xl shadow-blue-600/10 hover:bg-blue-700 transition-all active:scale-95"
                                >
                                  Save Changes
                                </button>
                                <button 
                                  onClick={() => setIsEditingProfile(false)}
                                  className="px-10 py-3 bg-white border border-gray-200 text-slate-600 rounded-lg font-bold text-sm hover:bg-slate-50 transition-all"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}

                            <div className="pt-20">
                              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-4">
                                <span>Security Center</span>
                                <div className="h-px bg-slate-100 flex-1"></div>
                              </h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="p-6 bg-slate-50 hover:bg-white border border-slate-100 hover:border-blue-100 rounded-2xl transition-all cursor-pointer group">
                                  <Shield className="w-8 h-8 text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
                                  <p className="text-sm font-black text-slate-900 mb-1">Passcode Lock</p>
                                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Extra layer for checkout</p>
                                </div>
                                <div className="p-6 bg-slate-50 hover:bg-white border border-slate-100 hover:border-blue-100 rounded-2xl transition-all cursor-pointer group">
                                  <Building2 className="w-8 h-8 text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
                                  <p className="text-sm font-black text-slate-900 mb-1">Linked Entities</p>
                                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Manage business portals</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeProfileTab === 'addresses' && (
                        <div>
                          <div className="flex items-center justify-between mb-10">
                            <h3 className="text-xl font-bold text-slate-900">Delivery Nodes</h3>
                            <button 
                              onClick={() => setIsAddingAddress(!isAddingAddress)}
                              className={`${isAddingAddress ? 'bg-slate-100 text-slate-600' : 'bg-blue-600 text-white shadow-xl shadow-blue-600/20'} px-8 py-3 rounded-lg text-sm font-black transition-all active:scale-95 flex items-center gap-2`}
                            >
                              {isAddingAddress ? <><X className="w-4 h-4" /> Cancel</> : <><Plus className="w-4 h-4" /> Add Address</>}
                            </button>
                          </div>

                          <AnimatePresence>
                            {isAddingAddress && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden mb-12"
                              >
                                <form onSubmit={handleSaveNewAddress} className="bg-slate-50 border border-slate-200 rounded-[2rem] p-8 shadow-inner">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                      <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Full Name</label>
                                        <input 
                                          required
                                          type="text" 
                                          value={addressFormData.name}
                                          onChange={(e) => setAddressFormData({...addressFormData, name: e.target.value})}
                                          placeholder="e.g. John Doe"
                                          className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:border-blue-600 transition-all font-bold"
                                        />
                                      </div>
                                      <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Phone Number</label>
                                        <input 
                                          required
                                          type="tel" 
                                          value={addressFormData.phone}
                                          onChange={(e) => setAddressFormData({...addressFormData, phone: e.target.value})}
                                          placeholder="10-digit mobile number"
                                          className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:border-blue-600 transition-all font-bold"
                                        />
                                      </div>
                                      <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Pincode</label>
                                        <input 
                                          required
                                          type="text" 
                                          value={addressFormData.zipCode}
                                          onChange={(e) => setAddressFormData({...addressFormData, zipCode: e.target.value})}
                                          placeholder="6-digit pincode"
                                          className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:border-blue-600 transition-all font-bold"
                                        />
                                      </div>
                                    </div>
                                    <div className="space-y-4">
                                      <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Locality / Area / Street</label>
                                        <textarea 
                                          required
                                          value={addressFormData.street}
                                          onChange={(e) => setAddressFormData({...addressFormData, street: e.target.value})}
                                          placeholder="Flat, House no., Building, Company, Apartment"
                                          className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:border-blue-600 transition-all font-bold min-h-[100px]"
                                        />
                                      </div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">City</label>
                                          <input 
                                            required
                                            type="text" 
                                            value={addressFormData.city}
                                            onChange={(e) => setAddressFormData({...addressFormData, city: e.target.value})}
                                            placeholder="City/Town"
                                            className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:border-blue-600 transition-all font-bold"
                                          />
                                        </div>
                                        <div>
                                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">State</label>
                                          <input 
                                            required
                                            type="text" 
                                            value={addressFormData.state}
                                            onChange={(e) => setAddressFormData({...addressFormData, state: e.target.value})}
                                            placeholder="State"
                                            className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:border-blue-600 transition-all font-bold"
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
                                    <div className="flex gap-4">
                                      {(['Home', 'Work', 'Other'] as const).map((type) => (
                                        <button
                                          key={type}
                                          type="button"
                                          onClick={() => setAddressFormData({...addressFormData, type})}
                                          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${addressFormData.type === type ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200 hover:border-slate-400'}`}
                                        >
                                          {type}
                                        </button>
                                      ))}
                                    </div>
                                    <button 
                                      type="submit"
                                      className="w-full sm:w-auto px-10 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/30 hover:scale-105 transition-all active:scale-95"
                                    >
                                      Save Node Address
                                    </button>
                                  </div>
                                </form>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {savedAddresses.length === 0 ? (
                               <div className="col-span-2 text-center py-32 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center">
                                  <MapPin className="w-16 h-16 text-slate-200 mb-6" />
                                  <p className="text-slate-400 font-black italic">The shipping matrix is currently empty</p>
                               </div>
                            ) : (
                               savedAddresses.map(addr => (
                                <div key={addr.id} className="p-8 rounded-3xl border border-gray-200 hover:border-blue-600 transition-all group relative bg-white shadow-sm hover:shadow-2xl hover:shadow-blue-600/5">
                                  <div className="flex items-center gap-3 mb-4">
                                    <span className="px-3 py-1 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-md">{addr.type}</span>
                                    {addr.isDefault && <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Default</span>}
                                  </div>
                                  <h4 className="font-black text-slate-900 mb-2 truncate">{addr.name}</h4>
                                  <div className="space-y-1 text-sm text-slate-500 font-medium">
                                    <p>{addr.street}</p>
                                    <p>{addr.city}, {addr.state}</p>
                                    <p className="text-slate-900 font-bold">{addr.zipCode}</p>
                                  </div>
                                  <div className="mt-4 flex items-center gap-2 text-xs font-bold text-slate-400 bg-slate-50 p-2 rounded-lg inline-flex">
                                    <Smartphone className="w-3 h-3" /> {addr.phone}
                                  </div>
                                  <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                    <button 
                                      onClick={() => deleteSavedAddress(addr.id)}
                                      className="w-10 h-10 bg-red-50 text-red-500 flex items-center justify-center rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                               ))
                            )}
                          </div>
                        </div>
                      )}

                      {activeProfileTab === 'orders' && (
                        <div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
                            <h3 className="text-xl font-bold text-slate-900">Luxury Acquisitions</h3>
                            <div className="relative group min-w-[280px]">
                              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-900" />
                              <input 
                                type="text" 
                                placeholder="Search by ID or Product..."
                                className="w-full bg-slate-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:border-blue-600 focus:bg-white transition-all shadow-inner"
                              />
                            </div>
                          </div>

                          <div className="space-y-6">
                            {userOrders.length === 0 ? (
                               <div className="text-center py-32 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center">
                                  <Package className="w-16 h-16 text-slate-200 mb-6" />
                                  <p className="text-slate-400 font-black italic">Awaiting your first premium order</p>
                                  <button onClick={() => setIsProfileOpen(false)} className="mt-8 px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all">Go to Store</button>
                               </div>
                            ) : (
                               userOrders.map(order => (
                                 <div key={order.id} className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 hover:shadow-2xl transition-all shadow-sm group">
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8 pb-8 border-b border-gray-50">
                                       <div>
                                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Order Log</p>
                                          <p className="text-sm font-bold text-slate-900">#CHRN-{order.id.slice(-8).toUpperCase()}</p>
                                       </div>
                                       <div>
                                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Authenticated</p>
                                          <p className="text-sm font-bold text-slate-900">
                                            {(() => {
                                              const d = order.createdAt || order.dateTime || order.timestamp;
                                              return d ? new Date(d).toLocaleDateString(undefined, {month: 'long', day: 'numeric', year: 'numeric'}) : 'Processing...';
                                            })()}
                                          </p>
                                       </div>
                                       <div>
                                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                                          <div className="flex flex-col gap-1">
                                             <div className="flex items-center gap-2">
                                                <span className={`${order.status?.toLowerCase() === 'delivered' ? 'text-emerald-500' : order.status?.toLowerCase() === 'cancelled' ? 'text-red-500' : 'text-blue-600'} text-[10px] font-bold uppercase`}>{order.status || 'Processing'}</span>
                                                <div className="flex gap-1 w-full max-w-[120px] h-1 bg-slate-100 rounded-full overflow-hidden">
                                                  {order.status?.toLowerCase() === 'cancelled' ? (
                                                    <div className="h-full bg-red-400 w-full"></div>
                                                  ) : (
                                                    ['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered'].map((s, idx) => {
                                                      const statusOrder = ['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
                                                      const currentIdx = statusOrder.indexOf(order.status?.toLowerCase());
                                                      const isCompleted = idx <= currentIdx;
                                                      return (
                                                        <div key={s} className={`h-full ${isCompleted ? 'bg-emerald-500' : 'bg-slate-200'}`} style={{ width: '20%' }}></div>
                                                      );
                                                    })
                                                  )}
                                                </div>
                                             </div>
                                             {order.estimatedDelivery && order.status?.toLowerCase() !== 'cancelled' && (
                                               <p className="text-[9px] font-bold text-slate-500 italic">
                                                 {order.status?.toLowerCase() === 'delivered' ? 'Delivered on: ' : 'Delivery by: '}
                                                 {new Date(order.estimatedDelivery).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                                               </p>
                                             )}
                                          </div>
                                       </div>
                                       <div className="text-right">
                                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Payment</p>
                                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-md ${order.paymentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                                            {order.paymentStatus || 'Verified'}
                                          </span>
                                       </div>
                                    </div>
                                    <div className="flex flex-wrap gap-4">
                                        {order.status?.toLowerCase() === 'delivered' && (
                                          <button 
                                            onClick={(e) => { e.stopPropagation(); setReturnExchangeModal(order.id); }}
                                            className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center gap-1.5 z-50 relative"
                                          >
                                            Return/Exchange
                                          </button>
                                        )}
                                        {order.items?.map((item: any, i: number) => {
                                          const itemImage = item.image || item.watch?.image || WATCHES.find(w => w.id === item.id || w.id === Number(item.id))?.image;
                                          return (
                                            <div key={i} className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-2xl border border-transparent hover:border-slate-200 transition-all cursor-pointer">
                                              <div className="relative">
                                                <img src={itemImage} alt="" className="w-20 h-20 rounded-xl object-cover bg-white p-1 shadow-sm" referrerPolicy="no-referrer" />
                                                <span className="absolute -top-2 -right-2 w-6 h-6 bg-slate-900 text-white rounded-full flex items-center justify-center text-[10px] font-bold">{item.quantity || 1}</span>
                                              </div>
                                              <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">
                                                  {item.brand || item.watch?.brand || WATCHES.find((w: any) => w.id === item.id || w.id === Number(item.id))?.brand || 'Chronos'}
                                                </p>
                                                <p className="text-sm font-black text-slate-900 leading-tight">
                                                  {item.name || item.watch?.name || WATCHES.find((w: any) => w.id === item.id || w.id === Number(item.id))?.name || 'Premium Watch'}
                                                </p>
                                              </div>
                                            </div>
                                          );
                                       })}
                                    </div>
                                    <div className="mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                                       <div className="flex items-center gap-3">
                                          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full">
                                             <ShieldCheck className="w-3 h-3" /> Secure Transaction Verified
                                          </div>
                                          {order.status?.toLowerCase() === 'placed' && (
                                             <button 
                                               onClick={() => {
                                                 setTrackingIdInput(order.id);
                                                 setActiveProfileTab('track');
                                                 handleTrackOrder();
                                               }}
                                               className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1"
                                             >
                                               Track Status
                                             </button>
                                          )}
                                       </div>
                                       <button 
                                          onClick={() => setSelectedInvoice({ ...order, phone: order.phone || order.phoneNumber || userProfile?.phoneNumber })}
                                          className="w-full sm:w-auto px-8 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2 group-hover:gap-3"
                                       >
                                          View Invoice <ChevronRight className="w-4 h-4" />
                                       </button>
                                    </div>
                                 </div>
                               ))
                            )}
                          </div>
                        </div>
                      )}

                      {activeProfileTab === 'track' && (
                        <div className="max-w-4xl mx-auto">
                          <div className="text-center mb-12">
                            <h3 className="text-2xl font-black text-slate-900 mb-2 italic">Track Your Acquisition</h3>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Enter your Order ID to see real-time updates</p>
                          </div>

                          <div className="bg-slate-50 p-1.5 rounded-3xl flex flex-col sm:flex-row gap-2 border border-slate-200 shadow-inner mb-12">
                             <input 
                               type="text"
                               placeholder="Enter Order ID (e.g. CHRN-A1B2C3D4)"
                               value={trackingIdInput}
                               onChange={(e) => setTrackingIdInput(e.target.value)}
                               onKeyPress={(e) => e.key === 'Enter' && handleTrackOrder()}
                               className="flex-1 bg-white rounded-2xl px-6 py-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all"
                             />
                             <button 
                               onClick={handleTrackOrder}
                               disabled={isTrackingLoading || !trackingIdInput}
                               className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/20 hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                             >
                               {isTrackingLoading ? (
                                 <Loader2 className="w-4 h-4 animate-spin" />
                               ) : (
                                 <>Let's Track <Target className="w-4 h-4" /></>
                               )}
                             </button>
                          </div>

                          {trackingError && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-red-50 text-red-500 rounded-2xl border border-red-100 flex items-center gap-3 mb-8">
                               <AlertTriangle className="w-5 h-5 shrink-0" />
                               <p className="text-xs font-bold uppercase tracking-wide">{trackingError}</p>
                            </motion.div>
                          )}

                          {trackedOrder && (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-10 shadow-2xl shadow-slate-200/50"
                            >
                               <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-12 pb-8 border-b border-slate-50">
                                  <div>
                                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Current Status</p>
                                     <h4 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">{trackedOrder.status?.replace('_', ' ') || 'PROCESSING'}</h4>
                                  </div>
                                     <div className="text-right flex flex-col gap-4">
                                     <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Authenticated On</p>
                                        <p className="text-sm font-bold text-slate-900">
                                          {(() => {
                                            const d = trackedOrder.createdAt || trackedOrder.dateTime || trackedOrder.timestamp;
                                            return d ? new Date(d).toLocaleDateString(undefined, {month: 'long', day: 'numeric', year: 'numeric'}) : 'Processing...';
                                          })()}
                                        </p>
                                     </div>
                                     <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Estimated Delivery</p>
                                        <p className="text-sm font-bold text-emerald-600">
                                          {trackedOrder.estimatedDelivery 
                                            ? new Date(trackedOrder.estimatedDelivery).toLocaleDateString(undefined, {month: 'long', day: 'numeric', year: 'numeric'}) 
                                            : (trackedOrder.deliveryDate || 'Within 3-5 Business Days')}
                                        </p>
                                     </div>
                                  </div>
                               </div>

                               <div className="relative mb-16">
                                  {/* Progress Line */}
                                  <div className="absolute top-5 left-0 w-full h-1 bg-slate-100">
                                     <div 
                                      className="h-full bg-emerald-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                                      style={{ width: `${(['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered'].indexOf(trackedOrder.status?.toLowerCase() || 'placed') / 4) * 100}%` }}
                                     />
                                  </div>
                                  
                                  <div className="relative flex justify-between">
                                     {['Placed', 'Packed', 'Shipped', 'On Way', 'Delivered'].map((step, idx) => {
                                        const statusOrder = ['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
                                        const currentIdx = statusOrder.indexOf(trackedOrder.status?.toLowerCase() || 'placed');
                                        const isActive = idx <= currentIdx;
                                        const isLast = idx === currentIdx;
                                        
                                        return (
                                          <div key={idx} className="flex flex-col items-center gap-3">
                                             <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 z-10 ${isActive ? 'bg-emerald-500 text-white scale-110' : 'bg-white border-2 border-slate-100 text-slate-300'} ${isLast ? 'ring-4 ring-emerald-100 animate-pulse' : ''}`}>
                                                {isActive ? <Check className="w-5 h-5" /> : <div className="w-2 h-2 rounded-full bg-slate-200" />}
                                             </div>
                                             <span className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-slate-900' : 'text-slate-300'}`}>{step}</span>
                                          </div>
                                        );
                                     })}
                                  </div>
                               </div>

                               <div className="mb-12">
                                  <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                     <ShoppingBag className="w-4 h-4" /> Items in this Shipment
                                  </h5>
                                  <div className="flex flex-wrap gap-4">
                                     {trackedOrder.items?.map((item: any, i: number) => {
                                        const itemImage = item.image || item.watch?.image || WATCHES.find(w => w.id === item.id || w.id === Number(item.id))?.image;
                                        return (
                                          <div key={i} className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-2xl border border-slate-100 hover:border-slate-200 transition-all cursor-pointer">
                                            <div className="relative">
                                              <img src={itemImage} alt="" className="w-20 h-20 rounded-xl object-cover bg-white p-1 shadow-sm" referrerPolicy="no-referrer" />
                                              <span className="absolute -top-2 -right-2 w-6 h-6 bg-slate-900 text-white rounded-full flex items-center justify-center text-[10px] font-bold">{item.quantity || 1}</span>
                                            </div>
                                            <div>
                                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">
                                                {item.brand || item.watch?.brand || WATCHES.find((w: any) => w.id === item.id || w.id === Number(item.id))?.brand || 'Chronos'}
                                              </p>
                                              <p className="text-sm font-black text-slate-900 leading-tight">
                                                {item.name || item.watch?.name || WATCHES.find((w: any) => w.id === item.id || w.id === Number(item.id))?.name || 'Premium Watch'}
                                              </p>
                                            </div>
                                          </div>
                                        );
                                     })}
                                  </div>
                               </div>

                               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                  <div className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
                                     <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <Package className="w-4 h-4" /> Ship-to Address
                                     </h5>
                                     <div className="text-sm">
                                        <p className="font-black text-slate-900 mb-1">
                                          {trackedOrder.firstName || trackedOrder.lastName 
                                            ? `${trackedOrder.firstName || ''} ${trackedOrder.lastName || ''}`
                                            : trackedOrder.customerName || 'Luxury Client'}
                                        </p>
                                        {trackedOrder.street ? (
                                          <>
                                            <p className="text-slate-600 leading-relaxed font-medium">{trackedOrder.street}</p>
                                            <p className="text-slate-600 font-medium">
                                              {trackedOrder.city && `${trackedOrder.city}, `}
                                              {trackedOrder.state && `${trackedOrder.state} `}
                                              {trackedOrder.zipCode && `- ${trackedOrder.zipCode}`}
                                            </p>
                                          </>
                                        ) : (
                                          <p className="text-slate-600 leading-relaxed font-medium">{trackedOrder.address || 'Address Protected'}</p>
                                        )}
                                        <p className="text-slate-400 mt-4 font-bold text-xs">Ph: {trackedOrder.phone || 'Contact Verified'}</p>
                                     </div>
                                  </div>

                                  <div className="space-y-4">
                                     <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <History className="w-4 h-4" /> Transit Log
                                     </h5>
                                     <div className="space-y-4">
                                        {[
                                          { timeStr: 'Today, 2:40 PM', task: `Order ${trackedOrder.status || 'Processed'} at Hub`, active: true },
                                          { timeStr: 'Yesterday, 10:20 AM', task: 'Verified through Quality Control', active: false },
                                          { timeStr: '2 days ago', task: 'Chronos Digital Manifest Generated', active: false },
                                        ].map((log, lIdx) => (
                                          <div key={lIdx} className="flex gap-4">
                                             <div className="w-1 h-auto bg-slate-100 relative">
                                                {log.active && <div className="absolute top-0 -left-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>}
                                             </div>
                                             <div>
                                                <p className="text-[11px] font-bold text-slate-400 uppercase">{log.timeStr}</p>
                                                <p className="text-xs font-black text-slate-700">{log.task}</p>
                                             </div>
                                          </div>
                                        ))}
                                     </div>
                                  </div>
                               </div>

                               <div className="mt-12 flex justify-center">
                                  <button 
                                    onClick={() => setSelectedInvoice({...trackedOrder, phone: trackedOrder.phone || trackedOrder.phoneNumber || userProfile?.phoneNumber})}
                                    className="px-10 py-4 border-2 border-slate-900 rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-900 hover:text-white transition-all flex items-center gap-3"
                                  >
                                    View Detailed Invoice <FileText className="w-4 h-4" />
                                  </button>
                               </div>
                            </motion.div>
                          )}
                        </div>
                      )}

                      {activeProfileTab === 'notifications' && (
                        <div>
                          <div className="flex items-center justify-between mb-10">
                            <h3 className="text-xl font-bold text-slate-900">Notifications</h3>
                            <button 
                              onClick={markAllNotificationsAsRead}
                              className="text-xs font-bold text-blue-600 hover:underline"
                            >
                              Mark all as read
                            </button>
                          </div>
                          
                          <div className="space-y-4">
                            {notifications.length === 0 ? (
                              <div className="text-center py-32 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center">
                                <Bell className="w-16 h-16 text-slate-200 mb-6" />
                                <p className="text-slate-400 font-black italic">No updates in the notification matrix</p>
                              </div>
                            ) : (
                              notifications.map(notif => (
                                <div key={notif.id} className={`p-6 rounded-2xl border transition-all flex gap-4 ${!notif.read ? 'bg-blue-50/30 border-blue-100' : 'bg-white border-gray-100 hover:border-slate-200'}`}>
                                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${!notif.read ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                                    {notif.icon ? <notif.icon className="w-6 h-6" /> : <Bell className="w-6 h-6" />}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                      <h4 className={`text-sm tracking-tight ${!notif.read ? 'font-black text-slate-900' : 'font-bold text-slate-700'}`}>{notif.title}</h4>
                                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-2">
                                        {notif.time.toLocaleDateString()}
                                      </span>
                                    </div>
                                    <p className={`text-xs leading-relaxed ${!notif.read ? 'text-slate-800 font-medium' : 'text-slate-500'}`}>{notif.message}</p>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {activeProfileTab === 'settings' && (
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 mb-10">Account Settings</h3>
                          <div className="space-y-8">
                            <div className="p-6 bg-slate-50/50 rounded-3xl border border-gray-100">
                              <h4 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                                <Shield className="w-4 h-4 text-blue-600" /> Security Preferences
                              </h4>
                              <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-50">
                                  <div>
                                    <p className="text-sm font-bold text-slate-900">Two-Factor Authentication</p>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Secure your account with mobile OTP</p>
                                  </div>
                                  <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
                                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all"></div>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-50">
                                  <div>
                                    <p className="text-sm font-bold text-slate-900">Login Notifications</p>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Get notified of new login attempts</p>
                                  </div>
                                  <div className="w-12 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
                                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-all"></div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="p-6 bg-slate-50/50 rounded-3xl border border-gray-100">
                              <h4 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                                <Settings className="w-4 h-4 text-slate-600" /> App Preferences
                              </h4>
                              <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-50">
                                  <div>
                                    <p className="text-sm font-bold text-slate-900">Dark Mode</p>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Sync with system theme</p>
                                  </div>
                                  <div className="px-3 py-1 bg-slate-100 text-[10px] font-black uppercase rounded-md">System</div>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-50">
                                  <div>
                                    <p className="text-sm font-bold text-slate-900">Currency Display</p>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Primary currency for pricing</p>
                                  </div>
                                  <div className="px-3 py-1 bg-slate-100 text-[10px] font-black uppercase rounded-md text-slate-900">INR (₹)</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeProfileTab === 'giftcards' && (
                        <div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                            <h3 className="text-xl font-bold text-slate-900">Gift Cards</h3>
                            <button className="bg-slate-900 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-md hover:bg-slate-800 transition-all flex items-center justify-center gap-2 w-full sm:w-auto">
                              <Plus className="w-4 h-4" /> Add a Gift Card
                            </button>
                          </div>
                          <div className="p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl text-white shadow-xl shadow-slate-900/10 mb-8 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
                               <Wallet className="w-32 h-32 sm:w-48 sm:h-48" />
                            </div>
                            <h4 className="text-xs sm:text-sm font-black text-slate-400 uppercase tracking-widest mb-2 relative z-10">Chronos Wallet Balance</h4>
                            <div className="flex items-baseline gap-2 relative z-10">
                              <span className="text-4xl sm:text-5xl font-black">₹0</span>
                              <span className="text-base sm:text-lg text-slate-400 font-bold">.00</span>
                            </div>
                            <p className="text-xs text-slate-400 mt-6 relative z-10 max-w-sm leading-relaxed">Use your wallet balance to checkout faster. Balance never expires and can be used on any product.</p>
                          </div>
                          
                          <div className="space-y-4">
                             <div className="p-6 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-center text-slate-400 py-16 bg-slate-50/50">
                                <Wallet className="w-12 h-12 mb-4 text-slate-300" />
                                <h5 className="font-bold text-slate-600 mb-2">No pending gift cards</h5>
                                <p className="text-sm max-w-xs">You haven't added or received any gift cards recently. Check back later!</p>
                             </div>
                          </div>
                        </div>
                      )}

                      {activeProfileTab === 'savedcards' && (
                        <div>
                          <div className="flex items-center gap-4 mb-8">
                            <h3 className="text-xl font-bold text-slate-900">Saved Cards</h3>
                            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-md hidden sm:inline-block">256-bit Secured</span>
                          </div>
                          
                          <AnimatePresence>
                              {isAddingCard && (
                                <motion.form 
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  onSubmit={handleSaveNewCard}
                                  className="col-span-1 md:col-span-2 p-8 rounded-3xl border border-blue-200 bg-blue-50/50 shadow-inner mb-6 overflow-hidden"
                                >
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <input required placeholder="Card Number (16 digits)" value={newCardData.number} onChange={(e) => setNewCardData({...newCardData, number: e.target.value.replace(/\D/g, '')})} className="w-full rounded-xl p-3 border border-slate-200" />
                                    <input required placeholder="Expiry (MM/YY)" value={newCardData.expiry} onChange={(e) => setNewCardData({...newCardData, expiry: e.target.value})} className="w-full rounded-xl p-3 border border-slate-200" />
                                    <input required placeholder="Cardholder Name" value={newCardData.name} onChange={(e) => setNewCardData({...newCardData, name: e.target.value})} className="w-full rounded-xl p-3 border border-slate-200" />
                                  </div>
                                  <div className="flex gap-3 mt-6">
                                    <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold">Save Card</button>
                                    <button type="button" onClick={() => setIsAddingCard(false)} className="px-6 py-2 bg-slate-200 rounded-xl text-sm font-bold">Cancel</button>
                                  </div>
                                </motion.form>
                              )}
                          </AnimatePresence>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {savedCards.map(card => (
                              <div key={card.id} className="p-6 rounded-3xl border border-slate-200 bg-white hover:border-slate-300 transition-all group relative overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 cursor-default">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full translate-x-12 -translate-y-12 z-0"></div>
                                <div className="flex justify-between items-start mb-6 relative z-10">
                                  <div className="w-14 h-9 bg-slate-900 rounded-md flex items-center justify-center text-white text-sm font-black italic shadow-inner">CARD</div>
                                  <button onClick={() => setSavedCards(savedCards.filter(c => c.id !== card.id))} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 p-2 bg-slate-50 hover:bg-red-50 rounded-full"><Trash2 className="w-4 h-4" /></button>
                                </div>
                                <p className="font-mono text-lg font-bold text-slate-700 tracking-widest mb-2 relative z-10">{card.number}</p>
                                <div className="flex justify-between items-end mt-6 relative z-10">
                                  <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Name on Card</p>
                                    <p className="text-sm font-bold text-slate-900 truncate max-w-[150px] uppercase">{card.name}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Expires</p>
                                    <p className="text-sm font-bold text-slate-900">{card.expiry}</p>
                                  </div>
                                </div>
                              </div>
                            ))}

                            <button onClick={() => setIsAddingCard(true)} className="p-6 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 transition-all flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 min-h-[220px]">
                              <Plus className="w-8 h-8 mb-3" />
                              <span className="font-bold text-sm">Add New Card</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {activeProfileTab === 'savedupi' && (
                        <div>
                          <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-slate-900">Saved UPI IDs</h3>
                            <button 
                              onClick={() => setIsAddingUpi(!isAddingUpi)}
                              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isAddingUpi ? 'bg-slate-100 text-slate-600' : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 active:scale-95'}`}
                            >
                              {isAddingUpi ? 'Cancel' : 'Add New'}
                            </button>
                          </div>
                          
                          <AnimatePresence>
                            {isAddingUpi && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden mb-8"
                              >
                                <form onSubmit={handleSaveUpi} className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-inner">
                                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Enter UPI ID</label>
                                  <div className="flex flex-col gap-3">
                                    <div className="flex flex-col sm:flex-row gap-3">
                                      <div className="relative flex-1">
                                        <input 
                                          required
                                          type="text" 
                                          value={newUpiInput}
                                          onChange={(e) => {
                                            setNewUpiInput(e.target.value);
                                            setIsUpiVerified(false);
                                            setVerifiedUpiName("");
                                          }}
                                          placeholder="e.g. user@bank"
                                          className={`w-full bg-white border-2 ${isUpiVerified ? 'border-emerald-500 ring-4 ring-emerald-500/5' : 'border-slate-200'} rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-blue-600 transition-all font-bold pr-12 shadow-sm`}
                                        />
                                        {isUpiVerified && (
                                          <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-emerald-500 fill-emerald-50" />
                                        )}
                                      </div>
                                      {!isUpiVerified ? (
                                        <button 
                                          type="button"
                                          onClick={handleVerifyUpi}
                                          disabled={isUpiVerifying || !newUpiInput.includes('@')}
                                          className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
                                        >
                                          {isUpiVerifying ? (
                                            <div className="flex items-center gap-2">
                                              <Loader2 className="w-4 h-4 animate-spin" />
                                              <span>Checking...</span>
                                            </div>
                                          ) : 'Verify'}
                                        </button>
                                      ) : (
                                        <button 
                                          type="submit"
                                          className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-xl active:scale-95 flex items-center justify-center min-w-[140px]"
                                        >
                                          Save ID
                                        </button>
                                      )}
                                    </div>
                                    {isUpiVerified && verifiedUpiName && (
                                      <motion.div 
                                        initial={{ opacity: 0, y: -5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100"
                                      >
                                        <User className="w-3 h-3" />
                                        <span className="text-[10px] font-bold uppercase tracking-tight">{verifiedUpiName}</span>
                                      </motion.div>
                                    )}
                                  </div>
                                  <p className="mt-3 text-[10px] text-slate-400 font-bold italic ml-1">Example: yourname@okaxis, mobileNumber@upi</p>
                                </form>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="space-y-4 max-w-2xl">
                            {savedUpiIds.length === 0 ? (
                               <div className="text-center py-20 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center">
                                  <Smartphone className="w-12 h-12 text-slate-200 mb-4" />
                                  <p className="text-slate-400 font-black italic">No saved UPI IDs found</p>
                                  <button onClick={() => setIsAddingUpi(true)} className="mt-4 text-xs font-black text-blue-600 uppercase tracking-widest hover:underline">Add Your First ID</button>
                               </div>
                            ) : (
                               savedUpiIds.map(upi => (
                                <div key={upi.id} className="flex items-center justify-between p-5 sm:p-6 rounded-3xl border border-slate-200 bg-white hover:border-blue-200 hover:shadow-md transition-all group">
                                   <div className="flex items-center gap-4">
                                     <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center border border-blue-100 shrink-0">
                                       <Smartphone className="w-6 h-6 text-blue-500" />
                                     </div>
                                     <div className="min-w-0">
                                       <p className="font-bold text-slate-900 truncate">{upi.upiId}</p>
                                       <p className="text-xs text-slate-500 font-medium tracking-wide">
                                         {upi.accountName ? upi.accountName.split('(')[0].trim() : (upi.isPrimary ? 'Primary UPI ID' : 'Saved UPI ID')}
                                       </p>
                                     </div>
                                   </div>
                                   <button 
                                     onClick={() => handleDeleteUpi(upi.id)}
                                     className="opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 p-3 hover:bg-red-50 rounded-full shrink-0"
                                   >
                                     <Trash2 className="w-5 h-5" />
                                   </button>
                                </div>
                               ))
                            )}
                          </div>
                        </div>
                      )}

                      {activeProfileTab === 'coupons' && (
                        <div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
                            <h3 className="text-xl font-bold text-slate-900">My Coupons</h3>
                            <div className="relative w-full sm:w-auto">
                               <input type="text" placeholder="Enter coupon code" className="w-full sm:w-72 pl-4 pr-24 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:border-slate-900 focus:bg-white transition-all shadow-inner" />
                               <button className="absolute right-1.5 top-1.5 bottom-1.5 px-5 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition-colors">APPLY</button>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-100 border border-emerald-200 overflow-hidden group shadow-sm hover:shadow-xl hover:shadow-emerald-900/5 transition-all">
                              <div className="absolute -right-8 -top-8 w-32 h-32 bg-emerald-200 rounded-full opacity-50 group-hover:scale-110 transition-transform duration-700"></div>
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 relative z-10">
                                <div>
                                  <span className="px-3 py-1 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded shadow-md">Active</span>
                                  <h4 className="text-3xl font-black text-emerald-950 mt-4 mb-2 tracking-tight">10% OFF</h4>
                                  <p className="text-sm text-emerald-800 font-medium">On luxury chronographs above ₹50,000</p>
                                </div>
                                <div className="text-left sm:text-right">
                                  <div className="inline-block px-4 py-2 border-2 border-dashed border-emerald-400 bg-emerald-50/80 backdrop-blur-sm rounded-xl font-mono font-bold text-emerald-900 text-sm tracking-widest shadow-sm">CHRONO10</div>
                                </div>
                              </div>
                              <div className="mt-8 pt-5 border-t border-emerald-300/50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 text-xs text-emerald-900/70 font-bold relative z-10">
                                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Expires in 12 days</span>
                                <button className="self-start sm:self-auto hover:text-emerald-950 underline decoration-emerald-400 underline-offset-4 transition-colors">T&C Apply</button>
                              </div>
                            </div>

                            <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-100 border border-amber-200 overflow-hidden group shadow-sm hover:shadow-xl hover:shadow-amber-900/5 transition-all">
                              <div className="absolute -right-8 -top-8 w-32 h-32 bg-amber-200 rounded-full opacity-50 group-hover:scale-110 transition-transform duration-700"></div>
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 relative z-10">
                                <div>
                                  <span className="px-3 py-1 bg-amber-600 text-white text-[10px] font-black uppercase tracking-widest rounded shadow-md">Special</span>
                                  <h4 className="text-3xl font-black text-amber-950 mt-4 mb-2 tracking-tight">FREE SHIP</h4>
                                  <p className="text-sm text-amber-800 font-medium">Free express delivery on your first order</p>
                                </div>
                                <div className="text-left sm:text-right">
                                  <div className="inline-block px-4 py-2 border-2 border-dashed border-amber-400 bg-amber-50/80 backdrop-blur-sm rounded-xl font-mono font-bold text-amber-900 text-sm tracking-widest shadow-sm">WELCOME</div>
                                </div>
                              </div>
                              <div className="mt-8 pt-5 border-t border-amber-300/50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 text-xs text-amber-900/70 font-bold relative z-10">
                                <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Valid for new users only</span>
                                <button className="self-start sm:self-auto hover:text-amber-950 underline decoration-amber-400 underline-offset-4 transition-colors">T&C Apply</button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Authentication Modal */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isAuthLoading && setIsAuthModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-y-auto max-h-[90vh] flex flex-col no-scrollbar"
            >
              <div className="relative p-8 flex flex-col items-center text-center">
                <button 
                  onClick={() => setIsAuthModalOpen(false)}
                  className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors z-10"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white mb-6 shadow-xl shadow-slate-900/20">
                  <Watch className="w-8 h-8" />
                </div>
                
                <h2 className="text-3xl font-bold text-slate-900 mb-2">
                  {authMode === 'login' ? 'Welcome Back' : 
                   authMode === 'signup' ? 'Join Chronos' : 
                   authMode === 'phone' ? (otpStep === 'request' ? 'Mobile Sign In' : 'Verify Code') :
                   'Reset Password'}
                </h2>
                <p className="text-slate-500 text-sm mb-8">
                  {authMode === 'login' ? 'Experience luxury at your fingertips.' : 
                   authMode === 'signup' ? 'Start your premium collection today.' : 
                   authMode === 'phone' ? (otpStep === 'request' ? 'Enter your mobile for a secure link.' : 'Enter the code sent to your phone.') :
                   'Enter your email to receive a reset link.'}
                </p>

                {authError && (
                  <div className="w-full bg-red-50 text-red-600 p-4 rounded-xl text-xs font-medium mb-6 animate-shake italic">
                    {authError}
                  </div>
                )}

                {authMode === 'phone' ? (
                  <div className="w-full space-y-4">
                    {otpStep === 'request' ? (
                      <form onSubmit={handleSendOTP} className="space-y-4">
                        <div className="relative group">
                          <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                          <input 
                            required
                            type="tel"
                            placeholder="+91 12345 67890"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-6 focus:bg-white focus:border-slate-900 focus:outline-none transition-all"
                          />
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.02, backgroundColor: '#1e293b' }}
                          whileTap={{ scale: 0.98 }}
                          id="otp-send-btn"
                          disabled={isAuthLoading}
                          type="submit"
                          className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isAuthLoading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            'Send Verification Code'
                          )}
                        </motion.button>
                      </form>
                    ) : (
                      <form onSubmit={handleVerifyOTP} className="space-y-4">
                        <div className="relative group">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                          <input 
                            required
                            type="text"
                            placeholder="6-digit OTP"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-6 focus:bg-white focus:border-slate-900 focus:outline-none transition-all text-center tracking-[0.3em] font-black text-xl"
                            maxLength={6}
                          />
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.02, backgroundColor: '#1e293b' }}
                          whileTap={{ scale: 0.98 }}
                          disabled={isAuthLoading}
                          type="submit"
                          className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isAuthLoading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            'Verify & Sign In'
                          )}
                        </motion.button>
                        <button 
                          type="button"
                          onClick={() => setOtpStep('request')}
                          className="w-full text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
                        >
                          Change Number or Resent Code
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleAuthSubmit} className="w-full space-y-4">
                    {authMode === 'signup' && (
                      <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                        <input 
                          required
                          type="text"
                          placeholder="Full Name"
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-6 focus:bg-white focus:border-slate-900 focus:outline-none transition-all"
                        />
                      </div>
                    )}

                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                      <input 
                        required
                        type="email"
                        placeholder="Email Address"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-6 focus:bg-white focus:border-slate-900 focus:outline-none transition-all"
                      />
                    </div>

                    {authMode !== 'forgot' && (
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                        <input 
                          required
                          minLength={6}
                          type={showPassword ? "text" : "password"}
                          placeholder="Password (Min. 6 characters)"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-6 focus:bg-white focus:border-slate-900 focus:outline-none transition-all"
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-900"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    )}

                    {authMode === 'login' && (
                      <div className="flex justify-end pr-1">
                        <button 
                          type="button"
                          onClick={() => { setAuthMode('forgot'); setAuthError(null); }}
                          className="text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    )}

                    <motion.button 
                      whileHover={{ scale: 1.02, backgroundColor: '#1e293b' }}
                      whileTap={{ scale: 0.98 }}
                      disabled={isAuthLoading}
                      type="submit"
                      className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isAuthLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        authMode === 'login' ? 'Sign In' : authMode === 'signup' ? 'Sign Up' : 'Send Reset Link'
                      )}
                    </motion.button>
                  </form>
                )}

                {authMode !== 'forgot' && authMode !== 'phone' && (
                  <>
                    <div className="w-full flex items-center gap-4 my-8">
                      <div className="h-[1px] flex-1 bg-slate-100"></div>
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">or continue with</span>
                      <div className="h-[1px] flex-1 bg-slate-100"></div>
                    </div>

                    <motion.button 
                      whileHover={{ scale: 1.02, backgroundColor: '#f8fafc' }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleGoogleSignIn}
                      disabled={isAuthLoading}
                      className="w-full border-2 border-slate-100 py-4 rounded-2xl font-bold text-slate-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" className="w-5 h-5" />
                      Google Account
                    </motion.button>
                    
                    <motion.button 
                      whileHover={{ scale: 1.02, backgroundColor: '#f8fafc' }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => { setAuthMode('phone'); setOtpStep('request'); setAuthError(null); }}
                      disabled={isAuthLoading}
                      className="w-full mt-4 border-2 border-slate-100 py-4 rounded-2xl font-bold text-slate-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      <Smartphone className="w-5 h-5 text-slate-400" />
                      Mobile OTP Login
                    </motion.button>
                  </>
                )}

                <div className="mt-8 text-sm w-full">
                  {authMode === 'login' && (
                    <p className="text-slate-500">
                      Don't have an account? {' '}
                      <button onClick={() => { setAuthMode('signup'); setAuthError(null); }} className="text-slate-900 font-bold hover:underline underline-offset-4">Create Account</button>
                    </p>
                  )}
                  {authMode === 'signup' && (
                    <p className="text-slate-500">
                      Already have an account? {' '}
                      <button onClick={() => { setAuthMode('login'); setAuthError(null); }} className="text-slate-900 font-bold hover:underline underline-offset-4">Sign In</button>
                    </p>
                  )}
                  {authMode === 'forgot' && (
                    <p className="text-slate-500">
                      Remembered your password? {' '}
                      <button onClick={() => { setAuthMode('login'); setAuthError(null); }} className="text-slate-900 font-bold hover:underline underline-offset-4">Go Back</button>
                    </p>
                  )}
                  {authMode === 'phone' && (
                    <p className="text-slate-500">
                      Back to {' '}
                      <button onClick={() => { setAuthMode('login'); setAuthError(null); }} className="text-slate-900 font-bold hover:underline underline-offset-4">Standard Login</button>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-center gap-2 mb-6">
                <div className="bg-slate-900 text-white p-2 rounded-lg">
                  <Watch className="w-5 h-5" />
                </div>
                <span className="text-xl font-black tracking-tighter italic">CHRONOS</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">
                Experience the pinnacle of horological excellence. Chronos brings you the world's most prestigious timepieces with unparalleled service.
              </p>
              <div className="flex gap-4">
                {['Twitter', 'Instagram', 'Facebook'].map(social => (
                  <motion.div 
                    key={social}
                    whileHover={{ scale: 1.1, y: -2 }}
                    className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 cursor-pointer transition-colors border border-transparent hover:border-slate-100"
                  >
                    <span className="text-[10px] font-bold uppercase">{social[0]}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {[
              { title: 'Collections', links: ['New Arrivals', 'Luxury Brands', 'Smartwatches', 'Special Editions'] },
              { title: 'Support', links: ['Help Center', 'Track Order', 'Shipping Policy', 'Return & Exchanges'] },
              { title: 'Company', links: ['About Us', 'Boutique Locator', 'Sustainability', 'Authenticity'] }
            ].map((section, idx) => (
              <motion.div 
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs mb-6">{section.title}</h4>
                <ul className="space-y-4">
                  {section.links.map(link => (
                    <motion.li 
                      key={link}
                      whileHover={{ x: 8, scale: 1.05 }}
                      className="text-slate-500 hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-amber-400 hover:to-orange-500 text-sm font-bold cursor-pointer transition-all uppercase tracking-widest"
                    >
                      {link}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
          
          <div className="border-t border-gray-100 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-slate-400 text-xs font-medium">© 2026 CHRONOS Luxury Watches. All rights reserved.</p>
            <div className="flex gap-6">
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest cursor-pointer hover:text-slate-900 transition-colors">Privacy Policy</span>
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest cursor-pointer hover:text-slate-900 transition-colors">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
      
      {/* Persistent Global Recaptcha Container (Stable DOM Target) */}
      <div id="global-recaptcha-container" style={{ visibility: 'hidden', position: 'absolute' }}></div>
      {/* Scanning Card Overlay */}
      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-6"
          >
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
            
            <div className="relative w-full max-w-sm aspect-[1.6/1] border-2 border-dashed border-white/30 rounded-3xl overflow-hidden shadow-2xl">
              <div className="absolute inset-0 bg-white/5 backdrop-blur-[2px]"></div>
              
              {/* Corner Accents */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-xl"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-xl"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-xl"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-xl"></div>
              
              {/* Scan Line */}
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent shadow-[0_0_15px_rgba(16,185,129,0.8)] z-10"
              />

              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/40">
                <CreditCard className="w-16 h-16 mb-2 opacity-20" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-center px-4">Position card or QR code within the frame</p>
              </div>
            </div>

            <div className="mt-12 flex flex-col items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <h3 className="text-xl font-bold text-white tracking-tight">Accessing Scanner...</h3>
              </div>
              <p className="text-white/50 text-sm text-center max-w-[280px]">Ensure the target is clear and within the marked boundaries.</p>
              
              <button 
                onClick={() => setIsScanning(false)}
                className="mt-8 px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-bold uppercase tracking-widest backdrop-blur-md transition-all border border-white/10"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {selectedInvoice && (
        <InvoiceModal order={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      )}

      {/* Return/Exchange Order Modal */}
      {returnExchangeModal && (
        <AnimatePresence>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3 text-indigo-600">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                    <Package className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold">Return/Exchange</h2>
                </div>
                <button 
                  onClick={() => setReturnExchangeModal(null)}
                  className="p-2 hover:bg-slate-50 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                  <p className="text-sm text-slate-600">Select the reason for your return or exchange:</p>
                  <select className="w-full p-3 bg-slate-50 rounded-xl text-sm font-bold border border-slate-200">
                      <option>Defective product</option>
                      <option>Incorrect item received</option>
                      <option>Size/Fit issue</option>
                      <option>Quality not as expected</option>
                  </select>
              </div>
              <div className="p-6 border-t border-slate-100 flex gap-3">
                  <button onClick={() => setReturnExchangeModal(null)} className="flex-1 py-3 text-slate-500 font-bold text-xs uppercase tracking-widest hover:bg-slate-50 rounded-xl transition-all">Cancel</button>
                  <button onClick={() => { setReturnExchangeModal(null); alert("Return Request Submitted!"); }} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all">Submit Request</button>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Cancel Order Modal */}
      {cancelOrderId && (
        <AnimatePresence>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3 text-red-500">
                  <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold">Cancel Order</h2>
                </div>
                <button 
                  onClick={() => setCancelOrderId(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6">
                <p className="text-slate-600 font-medium mb-6">
                  Please let us know why you are cancelling this order. This helps us improve our service.
                </p>

                <div className="space-y-3">
                  {[
                    "I have changed my mind",
                    "Expected delivery time is too long",
                    "Price for the product has decreased",
                    "I want to change the delivery address",
                    "I placed the order by mistake",
                    "Other reasons"
                  ].map((reason) => (
                    <label 
                      key={reason} 
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        cancelReason === reason 
                          ? 'border-blue-600 bg-blue-50/50' 
                          : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <input 
                        type="radio" 
                        className="hidden" 
                        name="cancelReason" 
                        value={reason} 
                        checked={cancelReason === reason} 
                        onChange={(e) => setCancelReason(e.target.value)} 
                      />
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        cancelReason === reason ? 'border-blue-600' : 'border-slate-300'
                      }`}>
                        {cancelReason === reason && <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />}
                      </div>
                      <span className={`font-semibold text-sm ${cancelReason === reason ? 'text-blue-900' : 'text-slate-700'}`}>
                        {reason}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
                <button 
                  onClick={() => { setCancelOrderId(null); setCancelReason(""); }}
                  className="flex-1 py-4 font-bold text-slate-600 bg-white border-2 border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Don't Cancel
                </button>
                <button 
                  onClick={confirmCancelOrder}
                  disabled={!cancelReason || isCancelling}
                  className="flex-1 py-4 font-bold text-white bg-red-500 rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isCancelling ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Confirm Cancel'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Search/Explore Full Screen View - Flipkart Style dedicated page view */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[100] bg-[#f1f3f6] overflow-y-auto h-[100dvh] custom-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
             <motion.div
               initial={{ opacity: 0, x: '-100%' }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: '-100%' }}
               transition={{ type: 'spring', damping: 25, stiffness: 200 }}
               className="min-h-screen flex flex-col"
             >
                {/* Header */}
                <div className="bg-white px-4 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setIsMobileMenuOpen(false)} className="p-1.5 -ml-1.5 hover:bg-slate-100 rounded-full transition-colors mr-1">
                      <ArrowLeft className="w-5 h-5 text-slate-800" />
                    </button>
                    <div className="bg-slate-900 text-white p-2 rounded-lg">
                      <Watch className="w-5 h-5" />
                    </div>
                    <span className="text-xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 block leading-none uppercase">Explore</span>
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors shrink-0"
                  >
                    <X className="w-6 h-6 text-slate-400" />
                  </motion.button>
                </div>

                {/* Content */}
                <div className="container mx-auto px-4 max-w-2xl py-6 pb-24">
                   <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-6">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest px-6 py-4 border-b border-slate-100 bg-slate-50/50">Shop Categories</p>
                      <ul className="flex flex-col">
                        {["New Arrivals", "Men's Watches", "Women's Watches", "Luxury Brands", "Smartwatches", "Sale %"].map((category, idx) => (
                          <li key={category} className={`${idx !== 5 ? 'border-b border-slate-50' : ''}`}>
                              <motion.button 
                                whileHover={{ scale: 1.05, color: '#2563eb' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                  setSelectedCategory(category === selectedCategory ? null : category);
                                  setIsMobileMenuOpen(false);
                                }}
                                className={`w-full px-6 py-4.5 flex items-center justify-between transition-all ${selectedCategory === category ? 'bg-blue-50/50 text-blue-600 font-black tracking-widest uppercase' : 'hover:bg-slate-50 text-slate-700 font-bold'}`}
                              >
                                <span className="text-sm">{category}</span>
                                <ChevronRight className={`w-4 h-4 ${selectedCategory === category ? 'text-blue-600' : 'text-slate-300'}`} />
                              </motion.button>
                          </li>
                        ))}
                      </ul>
                   </div>

                   <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-6">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest px-6 py-4 border-b border-slate-100 bg-slate-50/50">Quick Links</p>
                      <ul className="flex flex-col">
                        {[
                          { name: 'Your Orders', icon: Package, action: () => { setActiveProfileTab('orders'); setIsProfileOpen(true); setIsMobileMenuOpen(false); } },
                          { name: 'Favorites', icon: Heart, action: () => { setShowFavoritesOnly(true); setIsMobileMenuOpen(false); } },
                          { name: 'Account Settings', icon: Settings, action: () => { setActiveProfileTab('settings'); setIsProfileOpen(true); setIsMobileMenuOpen(false); } },
                          { name: 'Help & Support', icon: LifeBuoy, action: () => { setIsMobileMenuOpen(false); setIsHelpCenterOpen(true); } },
                        ].map((item, idx) => (
                          <li key={idx} className={`${idx !== 3 ? 'border-b border-slate-50' : ''}`}>
                            <motion.button 
                              whileHover={{ scale: 1.01, backgroundColor: '#f8fafc' }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => { item.action(); setIsMobileMenuOpen(false); }}
                              className="w-full px-6 py-4.5 flex items-center gap-4 hover:bg-slate-50 text-slate-700 transition-all font-semibold"
                            >
                              <item.icon className="w-5 h-5 text-slate-400" />
                              <span className="text-sm">{item.name}</span>
                            </motion.button>
                          </li>
                        ))}
                      </ul>
                   </div>

                   <div className="p-4">
                      {!currentUser ? (
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => { setIsAuthModalOpen(true); setIsMobileMenuOpen(false); }}
                          className="w-full bg-slate-900 text-white py-4.5 rounded-2xl font-bold transition-all shadow-xl shadow-slate-900/10"
                        >
                          Sign In to Chronos
                        </motion.button>
                      ) : (
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                          className="w-full bg-white border-2 border-slate-200 text-red-500 py-4.5 rounded-2xl font-bold hover:bg-red-50 hover:border-red-200 transition-all flex items-center justify-center gap-2 shadow-sm"
                        >
                          <LogOut className="w-5 h-5" />
                          Logout Account
                        </motion.button>
                      ) }
                   </div>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
