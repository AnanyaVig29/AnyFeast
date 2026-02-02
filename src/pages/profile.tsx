import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ShoppingBag, Mail, Phone, MapPin, User, UtensilsCrossed, Bell, Activity, AlertCircle, Info, LogOut, Search, Mic, Camera, ShoppingCart } from "lucide-react";

type MenuSection = "orders" | "addresses" | "profile" | "meal-planner" | "subscription" | "nutrition" | "allergies" | "about";

export default function ProfilePage() {
  const [, setLocation] = useLocation();
  const [activeSection, setActiveSection] = useState<MenuSection>("orders");
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState({
    name: "AnyFeast User",
    email: "ananyavig29@gmail.com",
    phone: "+982662013712",
    address: "123 Main Street, New Delhi - 110001",
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
      setLocation('/auth');
      return;
    }

    const name = localStorage.getItem('userName') || 'AnyFeast User';
    const email = localStorage.getItem('userEmail') || 'user@anyfeast.com';
    const phone = localStorage.getItem('userPhone') || '+982662013712';
    setUserData(prev => ({ ...prev, name, email, phone }));
  }, [setLocation]);

  const handleLogout = () => {
    // Save current user's data before logout
    const currentUserEmail = localStorage.getItem('anyfeast_currentUser');
    if (currentUserEmail) {
      const storedUsers = JSON.parse(localStorage.getItem('anyfeast_users') || '{}');
      if (storedUsers[currentUserEmail]) {
        const onboardingData: Record<string, string> = {};
        const onboardingKeys = [
          'onboarding_step', 'onboarding_country', 'onboarding_gender',
          'onboarding_day', 'onboarding_month', 'onboarding_year',
          'onboarding_height', 'onboarding_weight', 'onboarding_unitSystem',
          'onboarding_goal', 'onboarding_targetWeight', 'onboarding_pace',
          'onboarding_activity', 'onboarding_selectedActivities', 'onboarding_dietType',
          'onboarding_allergies', 'onboarding_dislikes', 'onboarding_cuisines',
          'onboarding_healthGoals', 'onboarding_cookingTime', 'onboarding_kitchenSetup',
          'onboarding_heavyMeal', 'onboarding_cookingFrequency', 'onboarding_cookingDays',
          'onboarding_weeklyBudget'
        ];

        onboardingKeys.forEach(key => {
          const value = localStorage.getItem(key);
          if (value) {
            onboardingData[key] = value;
          }
        });

        storedUsers[currentUserEmail].onboardingData = onboardingData;
        localStorage.setItem('anyfeast_users', JSON.stringify(storedUsers));
      }
    }

    // Clear session but keep users database
    const users = localStorage.getItem('anyfeast_users');
    localStorage.clear();
    if (users) {
      localStorage.setItem('anyfeast_users', users);
    }
    setLocation('/auth');
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      '⚠️ Are you sure you want to delete your account?\n\nThis will permanently delete:\n• Your profile and credentials\n• All onboarding data\n• Meal preferences and history\n\nThis action cannot be undone!'
    );

    if (!confirmed) return;

    const doubleConfirm = window.confirm(
      '🚨 FINAL WARNING!\n\nThis will permanently delete your account and all data.\n\nClick OK to DELETE your account forever.'
    );

    if (!doubleConfirm) return;

    // Get current user email
    const currentUserEmail = localStorage.getItem('anyfeast_currentUser');

    if (currentUserEmail) {
      // Remove user from database
      const storedUsers = JSON.parse(localStorage.getItem('anyfeast_users') || '{}');
      delete storedUsers[currentUserEmail];

      // Save updated users database
      if (Object.keys(storedUsers).length > 0) {
        localStorage.setItem('anyfeast_users', JSON.stringify(storedUsers));
      } else {
        localStorage.removeItem('anyfeast_users'); // Remove if no users left
      }
    }

    // Clear all session data
    const users = localStorage.getItem('anyfeast_users');
    localStorage.clear();
    if (users) {
      localStorage.setItem('anyfeast_users', users);
    }

    // Redirect to auth
    alert('✅ Your account has been permanently deleted.');
    setLocation('/auth');
  };

  const handleSaveProfile = () => {
    localStorage.setItem('userName', userData.name);
    localStorage.setItem('userEmail', userData.email);
    localStorage.setItem('userPhone', userData.phone);
    setIsEditing(false);
  };

  const menuItems = [
    { id: "orders" as MenuSection, icon: ShoppingBag, label: "Orders", description: "See All your Orders", color: "text-red-600", bgColor: "bg-red-50" },
    { id: "addresses" as MenuSection, icon: MapPin, label: "Addresses", description: "Edit Addresses", color: "text-red-600", bgColor: "bg-red-50" },
    { id: "profile" as MenuSection, icon: User, label: "Profile", description: "Make Changes To Your Account", color: "text-red-600", bgColor: "bg-red-50" },
    { id: "meal-planner" as MenuSection, icon: UtensilsCrossed, label: "Meal Planner", description: "Your Personalized Weekly Meal Plan", color: "text-red-600", bgColor: "bg-red-50" },
    { id: "subscription" as MenuSection, icon: Bell, label: "Subscription", description: "Get Notified on all Exciting Offers", color: "text-red-600", bgColor: "bg-red-50" },
    { id: "nutrition" as MenuSection, icon: Activity, label: "Nutrition Profile", description: "View your nutrition scan history", color: "text-red-600", bgColor: "bg-red-50" },
    { id: "allergies" as MenuSection, icon: AlertCircle, label: "Allergies & Dislikes", description: "Help Us with your Allergies & Dislikes", color: "text-red-600", bgColor: "bg-red-50" },
    { id: "about" as MenuSection, icon: Info, label: "About Us", description: "Know More About Us", color: "text-red-600", bgColor: "bg-red-50" },
  ];

  return (
    <div className="min-h-screen af-page-bg font-sans">
      {/* Premium Header - Global TopNav Style */}
      <header className="af-mesh-gradient af-glass-accent border-b border-white/40 sticky top-0 z-50">
        <div className="mx-auto w-full max-w-350 px-4">
          <div className="h-16 flex items-center justify-between">
            {/* Brand & Nav */}
            <div className="flex items-center gap-8 min-w-0">
              <button onClick={() => setLocation('/')} className="flex items-center gap-3 group min-w-0">
                <img
                  src="https://media.licdn.com/dms/image/v2/D4E0BAQHaJsgmbk3tOQ/company-logo_200_200/B4EZbgJuH5HAAI-/0/1747517370002/anyfeast_logo?e=2147483647&v=beta&t=H49UQf9ZANtQxPpN3gVF18V0FmfdGyqWbuectEGVMug"
                  alt="AnyFeast Logo"
                  className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl object-contain bg-white border border-black/10 shadow af-hover-lift transition-all"
                  style={{ background: 'white' }}
                />
                <span className="text-2xl font-extrabold tracking-tight text-neutral-900 group-hover:text-red-700 transition-colors whitespace-nowrap" style={{ fontFamily: '"Inter", sans-serif' }}>
                  AnyFeast
                </span>
              </button>

              <nav className="hidden md:flex items-center gap-6 text-[16px] text-black font-semibold ml-6">
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setLocation('/')}>Recipe</a>
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setLocation('/')}>Shop</a>
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setLocation('/')}>Festivals & Occasions</a>
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setLocation('/')}>Blog</a>
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setLocation('/')}>Our Story</a>
              </nav>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-3 text-black/70">
              <button onClick={() => setLocation('/')} className="h-10 w-10 rounded-full hover:bg-black/10 transition flex items-center justify-center" aria-label="Search">
                <Search className="h-5.5 w-5.5" strokeWidth={2} />
              </button>
              <button onClick={() => setLocation('/')} className="h-10 w-10 rounded-full hover:bg-black/10 transition flex items-center justify-center relative" aria-label="Voice Search">
                <Mic className="h-5.5 w-5.5" strokeWidth={2} />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">●</span>
              </button>
              <button onClick={() => setLocation('/')} className="h-10 w-10 rounded-full hover:bg-black/10 transition flex items-center justify-center relative" aria-label="Camera">
                <Camera className="h-5.5 w-5.5" strokeWidth={2} />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-orange-400 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">●</span>
              </button>
              <button className="h-10 w-10 rounded-full hover:bg-black/10 transition flex items-center justify-center relative" aria-label="Shopping Bag">
                <ShoppingBag className="h-5.5 w-5.5" strokeWidth={2} />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-green-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">●</span>
              </button>

              <div className="relative">
                <button className="h-10 w-10 rounded-full bg-neutral-900 border border-white/20 shadow-xl transition flex items-center justify-center group" aria-label="User">
                  <User size={18} className="text-white" strokeWidth={2.5} />
                </button>
              </div>

              <button className="relative h-11 w-11 rounded-full bg-red-600 text-white hover:bg-red-700 transition flex items-center justify-center shadow ml-1" aria-label="Cart">
                <ShoppingCart className="h-5.5 w-5.5" strokeWidth={2.2} />
                <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-white text-red-600 text-[11px] font-bold flex items-center justify-center shadow">0</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
          {/* Left Sidebar */}
          <div className="af-glass border-white/60 rounded-3xl shadow-premium overflow-hidden h-fit af-sketch-border">
            {/* User Info */}
            <div className="p-8 border-b border-black/5 af-mesh-gradient-orange opacity-90">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-white shadow-2xl flex items-center justify-center text-orange-600 border-4 border-white mb-4 af-hover-lift transition-all">
                  <User size={40} strokeWidth={2.5} />
                </div>
                <h3 className="font-black text-xl text-neutral-900 tracking-tight leading-none mb-2">{userData.name}</h3>
                <div className="flex items-center gap-1.5 text-orange-900/60 font-bold text-[10px] uppercase tracking-widest bg-orange-100/50 px-3 py-1 rounded-full">
                  <Activity size={10} /> {userData.phone}
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="p-3 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full text-left p-4 rounded-2xl transition-all duration-300 group ${isActive
                      ? 'bg-neutral-900 shadow-xl shadow-black/10'
                      : 'hover:bg-white/60'
                      }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl ${isActive ? 'bg-white/10' : item.bgColor} flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 shadow-sm`}>
                        <Icon size={18} className={isActive ? 'text-white' : item.color} strokeWidth={2.5} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`font-black text-sm tracking-tight ${isActive ? 'text-white' : 'text-neutral-800'}`}>
                          {item.label}
                        </div>
                        <div className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-white/50' : 'text-stone-400'}`}>
                          {item.description.split(' ').slice(0, 3).join(' ')}...
                        </div>
                      </div>
                      {isActive && <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-lg shadow-red-500/50"></div>}
                    </div>
                  </button>
                );
              })}

              <div className="pt-4 mt-4 border-t border-black/5 px-2">
                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="w-full text-left p-3 rounded-xl transition-all hover:bg-black/5 group mb-1"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center flex-shrink-0 group-hover:bg-neutral-900 transition-all duration-300">
                      <LogOut size={14} className="text-stone-500 group-hover:text-white transition-colors" strokeWidth={2.5} />
                    </div>
                    <span className="font-bold text-[11px] text-stone-500 group-hover:text-neutral-900 transition-colors uppercase tracking-widest">Logout</span>
                  </div>
                </button>

                {/* Delete Account Button */}
                <button
                  onClick={handleDeleteAccount}
                  className="w-full text-left p-3 rounded-xl transition-all hover:bg-red-50 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0 group-hover:bg-red-500 transition-all duration-300">
                      <AlertCircle size={14} className="text-red-500 group-hover:text-white transition-colors" strokeWidth={2.5} />
                    </div>
                    <span className="font-bold text-[11px] text-red-400 group-hover:text-red-600 transition-colors uppercase tracking-widest">Delete Account</span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Right Content Area */}
          <div className="af-glass border-white/60 rounded-[2.5rem] shadow-premium p-10 min-h-[700px] af-sketch-border af-fade-in relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-red-100/20 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="relative z-10">
              {/* Orders Section */}
              {activeSection === "orders" && (
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">Orders</h1>
                  <div className="flex flex-col items-center justify-center py-16">
                    <div className="w-48 h-48 mb-8">
                      <svg viewBox="0 0 200 200" className="w-full h-full">
                        <circle cx="100" cy="100" r="90" fill="#f3f4f6" stroke="#d1d5db" strokeWidth="2" />
                        {/* Vegetables illustration */}
                        <g transform="translate(100,100)">
                          {/* Carrot */}
                          <path d="M-30,-20 L-35,-10 L-25,-10 Z" fill="#ff6b35" />
                          <rect x="-32" y="-25" width="4" height="6" fill="#22c55e" />

                          {/* Tomato */}
                          <circle cx="0" cy="-15" r="12" fill="#ef4444" />
                          <path d="M-3,-27 L0,-30 L3,-27" fill="#22c55e" stroke="#22c55e" strokeWidth="2" />

                          {/* Broccoli */}
                          <circle cx="30" cy="-10" r="8" fill="#22c55e" />
                          <circle cx="35" cy="-15" r="7" fill="#22c55e" />
                          <circle cx="25" cy="-15" r="7" fill="#22c55e" />
                          <rect x="28" y="-5" width="4" height="10" fill="#86efac" />

                          {/* Onion */}
                          <ellipse cx="-25" cy="15" rx="10" ry="12" fill="#fef3c7" stroke="#fbbf24" strokeWidth="1" />
                          <path d="M-25,3 L-25,-2" stroke="#fbbf24" strokeWidth="2" />

                          {/* Pepper */}
                          <ellipse cx="10" cy="20" rx="8" ry="14" fill="#fbbf24" />
                          <rect x="8" y="6" width="4" height="4" fill="#22c55e" />

                          {/* Cucumber */}
                          <ellipse cx="-5" cy="10" rx="6" ry="16" fill="#86efac" transform="rotate(-30 -5 10)" />
                        </g>
                        {/* Circular border pattern */}
                        <circle cx="100" cy="100" r="90" fill="none" stroke="#9ca3af" strokeWidth="1" strokeDasharray="5,5" opacity="0.3" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">You have no orders</h3>
                    <button
                      onClick={() => setLocation('/')}
                      className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition shadow-md"
                    >
                      Order Now
                    </button>
                  </div>
                </div>
              )}

              {/* Addresses Section */}
              {activeSection === "addresses" && (
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">Addresses</h1>
                  <div className="space-y-4">
                    <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-red-300 transition">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                          <MapPin size={20} className="text-red-600 mt-1" />
                          <div>
                            <h3 className="font-bold text-gray-900">Home</h3>
                            <p className="text-sm text-gray-600 mt-1">{userData.address}</p>
                          </div>
                        </div>
                        <button className="text-sm text-red-600 hover:text-red-700 font-semibold">Edit</button>
                      </div>
                    </div>
                    <button className="w-full p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-red-400 hover:bg-red-50 transition text-red-600 font-semibold">
                      + Add New Address
                    </button>
                  </div>
                </div>
              )}

              {/* Profile Section */}
              {activeSection === "profile" && (
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-lg transition"
                    >
                      {isEditing ? 'Cancel' : 'Edit Profile'}
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                      <input
                        type="text"
                        value={userData.name}
                        onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none disabled:bg-gray-50 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        value={userData.email}
                        onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none disabled:bg-gray-50 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={userData.phone}
                        onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none disabled:bg-gray-50 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                      <textarea
                        value={userData.address}
                        onChange={(e) => setUserData({ ...userData, address: e.target.value })}
                        disabled={!isEditing}
                        rows={3}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none disabled:bg-gray-50 transition"
                      />
                    </div>

                    {isEditing && (
                      <button
                        onClick={handleSaveProfile}
                        className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition shadow-md"
                      >
                        Save Changes
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Meal Planner Section */}
              {activeSection === "meal-planner" && (
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">Meal Planner</h1>
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
                      <UtensilsCrossed size={40} className="text-red-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">Your Personalized Weekly Meal Plan</h3>
                    <p className="text-gray-600 mb-6">Get AI-powered meal recommendations based on your preferences</p>
                    <button
                      onClick={() => setLocation('/')}
                      className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
                    >
                      Go to Meal Planning Steps
                    </button>
                  </div>
                </div>
              )}

              {/* Subscription Section */}
              {activeSection === "subscription" && (
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">Subscription</h1>
                  <div className="space-y-4">
                    <div className="p-6 border-2 border-gray-200 rounded-xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-bold text-lg">Newsletter</h3>
                          <p className="text-sm text-gray-600">Get weekly recipes and cooking tips</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                        </label>
                      </div>
                    </div>
                    <div className="p-6 border-2 border-gray-200 rounded-xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-bold text-lg">Promotional Offers</h3>
                          <p className="text-sm text-gray-600">Be the first to know about exclusive deals</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Nutrition Profile Section */}
              {activeSection === "nutrition" && (
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">Nutrition Profile</h1>
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                      <Activity size={40} className="text-green-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">Track Your Nutrition</h3>
                    <p className="text-gray-600 mb-6">View your nutrition scan history and health insights</p>
                    <button className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition">
                      Start Tracking
                    </button>
                  </div>
                </div>
              )}

              {/* Allergies & Dislikes Section */}
              {activeSection === "allergies" && (
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">Allergies & Dislikes</h1>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Food Allergies</label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {['Nuts', 'Dairy', 'Gluten', 'Shellfish'].map((item) => (
                          <span key={item} className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-medium text-sm flex items-center gap-2">
                            {item}
                            <button className="hover:text-red-900">×</button>
                          </span>
                        ))}
                      </div>
                      <button className="text-sm text-red-600 hover:text-red-700 font-semibold">+ Add Allergy</button>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Dislikes</label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {['Mushrooms', 'Olives'].map((item) => (
                          <span key={item} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium text-sm flex items-center gap-2">
                            {item}
                            <button className="hover:text-gray-900">×</button>
                          </span>
                        ))}
                      </div>
                      <button className="text-sm text-gray-600 hover:text-gray-700 font-semibold">+ Add Dislike</button>
                    </div>
                  </div>
                </div>
              )}

              {/* About Us Section */}
              {activeSection === "about" && (
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">About Us</h1>
                  <div className="prose max-w-none">
                    <div className="mb-6">
                      <img
                        src="https://media.licdn.com/dms/image/v2/D4E0BAQHaJsgmbk3tOQ/company-logo_200_200/B4EZbgJuH5HAAI-/0/1747517370002/anyfeast_logo?e=2147483647&v=beta&t=H49UQf9ZANtQxPpN3gVF18V0FmfdGyqWbuectEGVMug"
                        alt="AnyFeast"
                        className="w-24 h-24 rounded-xl mb-4"
                      />
                      <h2 className="text-xl font-bold text-gray-900 mb-3">Welcome to AnyFeast</h2>
                      <p className="text-gray-600 leading-relaxed mb-4">
                        AnyFeast is your personalized cooking companion, powered by AI to bring you customized recipes,
                        meal plans, and grocery shopping experiences tailored to your tastes, dietary needs, and lifestyle.
                      </p>
                      <p className="text-gray-600 leading-relaxed mb-4">
                        Our mission is to make home cooking accessible, enjoyable, and healthy for everyone.
                        Whether you're a beginner or an experienced chef, we're here to inspire your culinary journey.
                      </p>
                      <div className="flex gap-4 mt-6">
                        <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition">
                          Contact Us
                        </button>
                        <button className="px-4 py-2 border-2 border-gray-300 hover:border-gray-400 text-gray-700 rounded-lg font-semibold transition">
                          Learn More
                        </button>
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
  );
}
