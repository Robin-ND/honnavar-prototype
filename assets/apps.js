/* The four apps: names, who uses them, navigation. Screen ids in `to` must exist. */
(function () {
  const P = window.P;
  P.app('customer', {
    name: 'Customer app', who: 'Families, students, working people, elders', icon: 'smartphone', url: 'honnavar.app',
    brand: { en: 'Honnavar Food', kn: 'ಹೊನ್ನಾವರ ಫುಡ್' }, home: 'customer/home', role: 'Customer',
    tabs: [
      { id: 'home', label: ['Home', 'ಮುಖಪುಟ'], icon: 'house', to: 'customer/home' },
      { id: 'orders', label: ['Orders', 'ಆರ್ಡರ್‌ಗಳು'], icon: 'receipt-text', to: 'customer/orders' },
      { id: 'cart', label: ['Cart', 'ಕಾರ್ಟ್'], icon: 'shopping-bag', to: 'customer/cart' },
      { id: 'account', label: ['Account', 'ಖಾತೆ'], icon: 'circle-user-round', to: 'customer/account' },
    ],
  });
  P.app('partner', {
    name: 'Restaurant app', who: 'Restaurants, cloud kitchens, home kitchens', icon: 'chef-hat', url: 'partner.honnavar.app',
    brand: { en: 'Honnavar Partner', kn: 'ಹೊನ್ನಾವರ ಪಾಲುದಾರ' }, brandSub: ["Nagvekar's Restaurant", 'ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್'], home: 'partner/orders', role: 'Restaurant staff',
    tabs: [
      { id: 'orders', label: ['Orders', 'ಆರ್ಡರ್‌ಗಳು'], icon: 'bell-ring', to: 'partner/orders' },
      { id: 'menu', label: ['Menu', 'ಮೆನು'], icon: 'book-open', to: 'partner/menu' },
      { id: 'hours', label: ['Hours', 'ಸಮಯ'], icon: 'clock', to: 'partner/hours' },
      { id: 'payouts', label: ['Payouts', 'ಪಾವತಿ'], icon: 'wallet', to: 'partner/today' },
      { id: 'more', label: ['Profile', 'ಪ್ರೊಫೈಲ್'], icon: 'store', to: 'partner/profile' },
    ],
  });
  P.app('rider', {
    name: 'Rider app', who: 'Delivery riders with a two-wheeler', icon: 'bike', url: 'rider.honnavar.app',
    brand: { en: 'Honnavar Rider', kn: 'ಹೊನ್ನಾವರ ರೈಡರ್' }, home: 'rider/jobs', role: 'Rider',
    tabs: [
      { id: 'jobs', label: ['Jobs', 'ಕೆಲಸಗಳು'], icon: 'package', to: 'rider/jobs' },
      { id: 'cash', label: ['Cash', 'ನಗದು'], icon: 'banknote', to: 'rider/cash' },
      { id: 'earnings', label: ['Earnings', 'ಗಳಿಕೆ'], icon: 'indian-rupee', to: 'rider/earnings' },
      { id: 'profile', label: ['Profile', 'ಪ್ರೊಫೈಲ್'], icon: 'user-round', to: 'rider/profile' },
    ],
  });
  P.app('admin', {
    name: 'Operator console', who: 'Operations team (web)', icon: 'layout-dashboard', url: 'ops.honnavar.app', devices: 'Web first; tablet and mobile supported',
    brand: { en: 'Honnavar Ops', kn: 'ಹೊನ್ನಾವರ ಆಪ್ಸ್' }, home: 'admin/board', role: 'Operator',
    tabs: [
      { id: 'board', label: ['Live board', 'ಲೈವ್ ಬೋರ್ಡ್'], icon: 'layout-dashboard', to: 'admin/board' },
      { id: 'orders', label: ['Orders', 'ಆರ್ಡರ್‌ಗಳು'], icon: 'receipt-text', to: 'admin/orders' },
      { id: 'phone', label: ['Phone order', 'ಫೋನ್ ಆರ್ಡರ್'], icon: 'phone-call', to: 'admin/phone-order' },
      { id: 'restaurants', label: ['Restaurants', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು'], icon: 'store', to: 'admin/restaurants' },
      { id: 'riders', label: ['Riders', 'ರೈಡರ್‌ಗಳು'], icon: 'bike', to: 'admin/riders' },
      { id: 'zones', label: ['Zones & fees', 'ವಲಯ ಮತ್ತು ಶುಲ್ಕ'], icon: 'map', to: 'admin/zones' },
      { id: 'complaints', label: ['Refunds & complaints', 'ಮರುಪಾವತಿ ಮತ್ತು ದೂರು'], icon: 'message-square-warning', to: 'admin/complaints' },
      { id: 'refund-rules', label: ['Refund rules', 'ಮರುಪಾವತಿ ನಿಯಮಗಳು'], icon: 'scale', to: 'admin/refund-rules' },
      { id: 'settlements', label: ['Settlements', 'ಸೆಟಲ್‌ಮೆಂಟ್'], icon: 'landmark', to: 'admin/settlements' },
      { id: 'customers', label: ['Customers', 'ಗ್ರಾಹಕರು'], icon: 'users', to: 'admin/customers' },
      { id: 'reports', label: ['Reports', 'ವರದಿಗಳು'], icon: 'chart-column', to: 'admin/reports' },
      { id: 'system', label: ['System', 'ಸಿಸ್ಟಂ'], icon: 'shield-check', to: 'admin/system' },
    ],
  });
})();
