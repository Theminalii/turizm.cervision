import { listBookings, listCustomers } from '@/lib/backend/core'
import { listMutablePageData } from '@/lib/backend/mutable-page-data'
import { getDashboardNotifications, getNotificationsPageData } from '@/lib/backend/notifications-store'

const monthLabels = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'İyn', 'İyl', 'Avq', 'Sen', 'Okt', 'Noy', 'Dek']

const dashboardSalesTrend = [
  { month: 'Yan', sales: 45000, bookings: 120 },
  { month: 'Fev', sales: 52000, bookings: 145 },
  { month: 'Mar', sales: 61000, bookings: 168 },
  { month: 'Apr', sales: 78000, bookings: 195 },
  { month: 'May', sales: 95000, bookings: 245 },
  { month: 'İyn', sales: 125000, bookings: 312 },
  { month: 'İyl', sales: 142000, bookings: 378 },
  { month: 'Avq', sales: 138000, bookings: 365 },
  { month: 'Sen', sales: 98000, bookings: 258 },
  { month: 'Okt', sales: 85000, bookings: 215 },
  { month: 'Noy', sales: 72000, bookings: 185 },
  { month: 'Dek', sales: 89000, bookings: 225 },
]

const dashboardTopDestinations = [
  { destination: 'Türkiyə', bookings: 245, revenue: 185000 },
  { destination: 'Dubay', bookings: 198, revenue: 320000 },
  { destination: 'Gürcüstan', bookings: 175, revenue: 78000 },
  { destination: 'İtaliya', bookings: 142, revenue: 265000 },
  { destination: 'Fransa', bookings: 118, revenue: 225000 },
  { destination: 'Maldiv', bookings: 95, revenue: 380000 },
]

const reportsData = {
  summary: {
    totalSales: 1108,
    totalSalesChange: 12.5,
    newCustomers: 324,
    newCustomersChange: 8.2,
    averageOrderValue: 1850,
    averageOrderValueChange: 5.7,
    topDestination: 'Türkiyə',
    topDestinationChange: -2.1,
  },
  salesByDestination: [
    { name: 'Türkiyə', value: 35 },
    { name: 'BƏƏ', value: 22 },
    { name: 'Avropa', value: 18 },
    { name: 'Asiya', value: 15 },
    { name: 'Digər', value: 10 },
  ],
  monthlySales: [
    { month: 'Yan', sales: 145, bookings: 89 },
    { month: 'Fev', sales: 132, bookings: 76 },
    { month: 'Mar', sales: 178, bookings: 102 },
    { month: 'Apr', sales: 195, bookings: 118 },
    { month: 'May', sales: 210, bookings: 134 },
    { month: 'İyn', sales: 248, bookings: 156 },
  ],
  topPackages: [
    { name: 'İstanbul Klassik 4 Gecə', bookings: 156, revenue: 226200, growth: 12.5 },
    { name: 'Dubai Premium 5 Gecə', bookings: 89, revenue: 257210, growth: 8.3 },
    { name: 'Antalya All-Inclusive 7 Gecə', bookings: 134, revenue: 288260, growth: 15.2 },
    { name: 'Roma-Florensiya 6 Gecə', bookings: 67, revenue: 167500, growth: -3.1 },
    { name: 'Balı Honeymoon 8 Gecə', bookings: 45, revenue: 202500, growth: 22.4 },
  ],
  customerSegments: [
    { segment: 'Ailə', count: 456, revenue: 845000 },
    { segment: 'Cütlük', count: 312, revenue: 624000 },
    { segment: 'Tək', count: 189, revenue: 283500 },
    { segment: 'Qrup', count: 78, revenue: 468000 },
    { segment: 'Korporativ', count: 45, revenue: 337500 },
  ],
  reportTemplates: [
    {
      id: 1,
      name: 'Aylıq Satış Hesabatı',
      description: 'Aylıq satış və gəlir təhlili',
      iconKey: 'BarChart3',
      lastGenerated: '15 May 2024',
    },
    {
      id: 2,
      name: 'Müştəri Seqmentasiya',
      description: 'Müştəri qrupları və davranış analizi',
      iconKey: 'Users',
      lastGenerated: '14 May 2024',
    },
    {
      id: 3,
      name: 'Destinasiya Performansı',
      description: 'İstiqamət üzrə satış və marjalar',
      iconKey: 'MapPin',
      lastGenerated: '13 May 2024',
    },
    {
      id: 4,
      name: 'Agent Performansı',
      description: 'B2B agent satış və komissiya',
      iconKey: 'LineChart',
      lastGenerated: '12 May 2024',
    },
  ],
}

const tasksData = [
  {
    id: 1,
    title: 'Əli Həsənovun viza sənədlərini hazırla',
    description: 'Türkiyə vizası üçün lazımi sənədləri topla',
    booking: 'BK-2024-001',
    assignee: 'Anar Kərimov',
    dueDate: '2024-01-18',
    priority: 'high',
    status: 'in_progress',
  },
  {
    id: 2,
    title: 'Otel rezervasiyasını təsdiqlə',
    description: 'Hilton Istanbul - 5 gecəlik rezervasiya',
    booking: 'BK-2024-002',
    assignee: 'Leyla Əliyeva',
    dueDate: '2024-01-16',
    priority: 'high',
    status: 'todo',
  },
  {
    id: 3,
    title: 'Transfer xidməti sifariş et',
    description: 'Hava limanı - Otel transferi',
    booking: 'BK-2024-003',
    assignee: 'Orxan Məmmədov',
    dueDate: '2024-01-19',
    priority: 'medium',
    status: 'todo',
  },
  {
    id: 4,
    title: 'Uçuş biletlərini göndər',
    description: 'E-biletləri müştəriyə email ilə göndər',
    booking: 'BK-2024-001',
    assignee: 'Anar Kərimov',
    dueDate: '2024-01-15',
    priority: 'high',
    status: 'done',
  },
  {
    id: 5,
    title: 'Sığorta sənədini hazırla',
    description: 'Səyahət sığortası sertifikatı',
    booking: 'BK-2024-004',
    assignee: 'Nigar Həsənova',
    dueDate: '2024-01-20',
    priority: 'low',
    status: 'todo',
  },
  {
    id: 6,
    title: 'Tur proqramını göndər',
    description: 'Detallı gündəlik proqram',
    booking: 'BK-2024-005',
    assignee: 'Leyla Əliyeva',
    dueDate: '2024-01-17',
    priority: 'medium',
    status: 'in_progress',
  },
]

const documentsData = [
  {
    id: 1,
    name: 'E-Bilet_AliHasanov_TK123.pdf',
    type: 'ticket',
    booking: 'BK-2024-001',
    customer: 'Əli Həsənov',
    size: '245 KB',
    uploadedAt: '2024-01-15T10:30:00',
    uploadedBy: 'Anar Kərimov',
  },
  {
    id: 2,
    name: 'Otel_Voucher_Hilton.pdf',
    type: 'voucher',
    booking: 'BK-2024-001',
    customer: 'Əli Həsənov',
    size: '380 KB',
    uploadedAt: '2024-01-15T11:00:00',
    uploadedBy: 'Anar Kərimov',
  },
  {
    id: 3,
    name: 'Passport_LeylaMammadova.jpg',
    type: 'passport',
    booking: 'BK-2024-002',
    customer: 'Leyla Məmmədova',
    size: '1.2 MB',
    uploadedAt: '2024-01-14T09:15:00',
    uploadedBy: 'Leyla Əliyeva',
  },
  {
    id: 4,
    name: 'Visa_OrxanQuliyev.pdf',
    type: 'visa',
    booking: 'BK-2024-003',
    customer: 'Orxan Quliyev',
    size: '520 KB',
    uploadedAt: '2024-01-13T14:20:00',
    uploadedBy: 'Nigar Həsənova',
  },
  {
    id: 5,
    name: 'Insurance_Certificate.pdf',
    type: 'insurance',
    booking: 'BK-2024-004',
    customer: 'Nigar Əliyeva',
    size: '180 KB',
    uploadedAt: '2024-01-12T16:45:00',
    uploadedBy: 'Orxan Məmmədov',
  },
  {
    id: 6,
    name: 'Transfer_Confirmation.pdf',
    type: 'voucher',
    booking: 'BK-2024-005',
    customer: 'Tural Hüseynov',
    size: '95 KB',
    uploadedAt: '2024-01-11T11:30:00',
    uploadedBy: 'Anar Kərimov',
  },
]

const visaApplicationsData = [
  {
    id: 'VIS-001',
    customer: 'Əli Həsənov',
    country: 'Türkiyə',
    type: 'Turist',
    submittedDate: '2024-01-10',
    appointmentDate: '2024-01-20',
    status: 'processing',
    progress: 60,
    documents: { submitted: 5, required: 6 },
  },
  {
    id: 'VIS-002',
    customer: 'Leyla Məmmədova',
    country: 'Şengen (İtaliya)',
    type: 'Turist',
    submittedDate: '2024-01-08',
    appointmentDate: '2024-01-25',
    status: 'approved',
    progress: 100,
    documents: { submitted: 8, required: 8 },
  },
  {
    id: 'VIS-003',
    customer: 'Orxan Quliyev',
    country: 'BƏƏ',
    type: 'Turist',
    submittedDate: '2024-01-12',
    appointmentDate: null,
    status: 'pending_docs',
    progress: 30,
    documents: { submitted: 3, required: 5 },
  },
  {
    id: 'VIS-004',
    customer: 'Nigar Əliyeva',
    country: 'ABŞ',
    type: 'Turist',
    submittedDate: '2024-01-05',
    appointmentDate: '2024-01-15',
    status: 'rejected',
    progress: 100,
    documents: { submitted: 10, required: 10 },
  },
  {
    id: 'VIS-005',
    customer: 'Tural Hüseynov',
    country: 'Böyük Britaniya',
    type: 'İş',
    submittedDate: '2024-01-14',
    appointmentDate: '2024-02-01',
    status: 'submitted',
    progress: 80,
    documents: { submitted: 7, required: 7 },
  },
]

const financeExpensesData = {
  expenseCategories: [
    { id: 'flights', name: 'Aviabiletlər', iconKey: 'Plane', color: 'bg-blue-500/10 text-blue-500' },
    { id: 'hotels', name: 'Otellər', iconKey: 'Building', color: 'bg-purple-500/10 text-purple-500' },
    { id: 'transport', name: 'Nəqliyyat', iconKey: 'Car', color: 'bg-green-500/10 text-green-500' },
    { id: 'meals', name: 'Yemək', iconKey: 'Utensils', color: 'bg-orange-500/10 text-orange-500' },
    { id: 'staff', name: 'İşçi xərcləri', iconKey: 'Users', color: 'bg-pink-500/10 text-pink-500' },
    { id: 'other', name: 'Digər', iconKey: 'Receipt', color: 'bg-slate-500/10 text-slate-500' },
  ],
  expenses: [
    {
      id: 'EXP-001',
      description: 'Turkish Airlines - İstanbul qrup bileti',
      category: 'flights',
      amount: 8500,
      date: '15 May 2024',
      booking: 'BK-2024-0542',
      supplier: 'Turkish Airlines',
      status: 'approved',
    },
    {
      id: 'EXP-002',
      description: 'Hilton Istanbul - 5 gecə, 12 otaq',
      category: 'hotels',
      amount: 12400,
      date: '14 May 2024',
      booking: 'BK-2024-0542',
      supplier: 'Hilton Hotels',
      status: 'approved',
    },
    {
      id: 'EXP-003',
      description: 'Hava limanı transferi - Dubai qrup',
      category: 'transport',
      amount: 1200,
      date: '14 May 2024',
      booking: 'BK-2024-0538',
      supplier: 'Dubai Transfer Co.',
      status: 'pending',
    },
    {
      id: 'EXP-004',
      description: 'Qrup naharı - Roma turu',
      category: 'meals',
      amount: 850,
      date: '13 May 2024',
      booking: 'BK-2024-0536',
      supplier: 'La Pergola Restaurant',
      status: 'approved',
    },
    {
      id: 'EXP-005',
      description: 'Bələdçi haqqı - Paris turu',
      category: 'staff',
      amount: 600,
      date: '13 May 2024',
      booking: 'BK-2024-0534',
      supplier: 'Paris Guides',
      status: 'pending',
    },
    {
      id: 'EXP-006',
      description: 'Viza xidmət haqqı',
      category: 'other',
      amount: 2400,
      date: '12 May 2024',
      booking: 'BK-2024-0530',
      supplier: 'Visa Center',
      status: 'rejected',
    },
  ],
  monthlySummary: {
    total: 142580,
    flights: 45200,
    hotels: 52400,
    transport: 12500,
    meals: 8900,
    staff: 15200,
    other: 8380,
  },
}

const profitLossData = {
  monthlyData: [
    { month: 'Yan', revenue: 145000, expenses: 98000, profit: 47000 },
    { month: 'Fev', revenue: 132000, expenses: 89000, profit: 43000 },
    { month: 'Mar', revenue: 178000, expenses: 112000, profit: 66000 },
    { month: 'Apr', revenue: 195000, expenses: 125000, profit: 70000 },
    { month: 'May', revenue: 210000, expenses: 142000, profit: 68000 },
    { month: 'İyn', revenue: 248000, expenses: 165000, profit: 83000 },
    { month: 'İyl', revenue: 285000, expenses: 185000, profit: 100000 },
    { month: 'Avq', revenue: 275000, expenses: 178000, profit: 97000 },
    { month: 'Sen', revenue: 198000, expenses: 132000, profit: 66000 },
    { month: 'Okt', revenue: 165000, expenses: 108000, profit: 57000 },
    { month: 'Noy', revenue: 142000, expenses: 95000, profit: 47000 },
    { month: 'Dek', revenue: 178000, expenses: 115000, profit: 63000 },
  ],
  categoryBreakdown: [
    { category: 'Turlar', revenue: 850000, expenses: 620000, profit: 230000, margin: 27.1 },
    { category: 'Aviabiletlər', revenue: 420000, expenses: 385000, profit: 35000, margin: 8.3 },
    { category: 'Otellər', revenue: 380000, expenses: 295000, profit: 85000, margin: 22.4 },
    { category: 'Transfer', revenue: 120000, expenses: 78000, profit: 42000, margin: 35.0 },
    { category: 'Viza', revenue: 95000, expenses: 45000, profit: 50000, margin: 52.6 },
    { category: 'Sığorta', revenue: 65000, expenses: 35000, profit: 30000, margin: 46.2 },
  ],
  summary: {
    totalRevenue: 2351000,
    totalExpenses: 1544000,
    grossProfit: 807000,
    netProfit: 687000,
    profitMargin: 29.2,
    revenueGrowth: 18.5,
    expenseGrowth: 12.3,
  },
}

const quotesData = [
  {
    id: 'Q-2024-001',
    customer: 'Əli Həsənov',
    title: 'İstanbul Tur Paketi',
    items: 3,
    amount: 2850,
    validUntil: '2024-01-25',
    status: 'sent',
    createdAt: '2024-01-10',
  },
  {
    id: 'Q-2024-002',
    customer: 'AzərTur MMC',
    title: 'Korporativ Dubay Səfəri',
    items: 5,
    amount: 18500,
    validUntil: '2024-01-30',
    status: 'accepted',
    createdAt: '2024-01-11',
  },
  {
    id: 'Q-2024-003',
    customer: 'Leyla Məmmədova',
    title: 'Maldiv Balayı Turu',
    items: 4,
    amount: 9200,
    validUntil: '2024-01-28',
    status: 'draft',
    createdAt: '2024-01-12',
  },
  {
    id: 'Q-2024-004',
    customer: 'Orxan Quliyev',
    title: 'Paris Weekend',
    items: 2,
    amount: 3100,
    validUntil: '2024-01-20',
    status: 'expired',
    createdAt: '2024-01-08',
  },
  {
    id: 'Q-2024-005',
    customer: 'Nigar Əliyeva',
    title: 'Antalya Ailə Turu',
    items: 3,
    amount: 4500,
    validUntil: '2024-02-05',
    status: 'sent',
    createdAt: '2024-01-14',
  },
  {
    id: 'Q-2024-006',
    customer: 'Tural Hüseynov',
    title: 'Tbilisi Qısa Tur',
    items: 2,
    amount: 850,
    validUntil: '2024-01-22',
    status: 'rejected',
    createdAt: '2024-01-09',
  },
]

const paymentsData = [
  {
    id: 'PAY-001',
    invoice: 'INV-2024-001',
    customer: 'Əli Həsənov',
    amount: 2850,
    method: 'card',
    type: 'income',
    status: 'completed',
    date: '2024-01-15T10:30:00',
  },
  {
    id: 'PAY-002',
    invoice: 'INV-2024-002',
    customer: 'AzərTur MMC',
    amount: 10000,
    method: 'transfer',
    type: 'income',
    status: 'completed',
    date: '2024-01-14T14:20:00',
  },
  {
    id: 'PAY-003',
    invoice: 'INV-2024-005',
    customer: 'Nigar Əliyeva',
    amount: 4500,
    method: 'cash',
    type: 'income',
    status: 'completed',
    date: '2024-01-14T09:15:00',
  },
  {
    id: 'PAY-004',
    invoice: 'INV-2024-007',
    customer: 'Rəşad Məmmədov',
    amount: 1500,
    method: 'card',
    type: 'refund',
    status: 'completed',
    date: '2024-01-13T16:45:00',
  },
  {
    id: 'PAY-005',
    invoice: 'INV-2024-003',
    customer: 'Leyla Məmmədova',
    amount: 5000,
    method: 'transfer',
    type: 'income',
    status: 'pending',
    date: '2024-01-13T11:00:00',
  },
  {
    id: 'PAY-006',
    invoice: 'INV-2024-008',
    customer: 'Fərid Əliyev',
    amount: 800,
    method: 'card',
    type: 'refund',
    status: 'failed',
    date: '2024-01-12T13:30:00',
  },
]

const invoicesData = [
  {
    id: 'INV-2024-001',
    customer: 'Əli Həsənov',
    booking: 'BK-2024-001',
    amount: 2850,
    paid: 2850,
    dueDate: '2024-01-25',
    status: 'paid',
    createdAt: '2024-01-10',
  },
  {
    id: 'INV-2024-002',
    customer: 'AzərTur MMC',
    booking: 'BK-2024-002',
    amount: 18500,
    paid: 10000,
    dueDate: '2024-01-30',
    status: 'partial',
    createdAt: '2024-01-11',
  },
  {
    id: 'INV-2024-003',
    customer: 'Leyla Məmmədova',
    booking: 'BK-2024-003',
    amount: 9200,
    paid: 0,
    dueDate: '2024-01-28',
    status: 'pending',
    createdAt: '2024-01-12',
  },
  {
    id: 'INV-2024-004',
    customer: 'Orxan Quliyev',
    booking: 'BK-2024-004',
    amount: 3100,
    paid: 0,
    dueDate: '2024-01-15',
    status: 'overdue',
    createdAt: '2024-01-08',
  },
  {
    id: 'INV-2024-005',
    customer: 'Nigar Əliyeva',
    booking: 'BK-2024-005',
    amount: 4500,
    paid: 4500,
    dueDate: '2024-02-05',
    status: 'paid',
    createdAt: '2024-01-14',
  },
  {
    id: 'INV-2024-006',
    customer: 'Tural Hüseynov',
    booking: 'BK-2024-006',
    amount: 850,
    paid: 0,
    dueDate: '2024-01-22',
    status: 'cancelled',
    createdAt: '2024-01-09',
  },
]

const suppliersData = [
  {
    id: 'SUP-001',
    name: 'Turkish Airlines',
    type: 'airline',
    country: 'Türkiyə',
    email: 'partners@thy.com',
    phone: '+90 212 444 0 849',
    rating: 4.8,
    activeContracts: 3,
    totalBookings: 245,
    status: 'active',
  },
  {
    id: 'SUP-002',
    name: 'Hilton Hotels',
    type: 'hotel',
    country: 'Beynəlxalq',
    email: 'corporate@hilton.com',
    phone: '+1 800 445 8667',
    rating: 4.9,
    activeContracts: 5,
    totalBookings: 189,
    status: 'active',
  },
  {
    id: 'SUP-003',
    name: 'AZAL',
    type: 'airline',
    country: 'Azərbaycan',
    email: 'corporate@azal.az',
    phone: '+994 12 598 88 88',
    rating: 4.5,
    activeContracts: 2,
    totalBookings: 412,
    status: 'active',
  },
  {
    id: 'SUP-004',
    name: 'Emirates',
    type: 'airline',
    country: 'BƏƏ',
    email: 'travel.agents@emirates.com',
    phone: '+971 4 214 4444',
    rating: 4.9,
    activeContracts: 2,
    totalBookings: 156,
    status: 'active',
  },
  {
    id: 'SUP-005',
    name: 'Rixos Hotels',
    type: 'hotel',
    country: 'Türkiyə',
    email: 'reservations@rixos.com',
    phone: '+90 242 310 41 41',
    rating: 4.7,
    activeContracts: 4,
    totalBookings: 98,
    status: 'active',
  },
  {
    id: 'SUP-006',
    name: 'Pegasus Airlines',
    type: 'airline',
    country: 'Türkiyə',
    email: 'corporate@flypgs.com',
    phone: '+90 850 250 87 87',
    rating: 4.2,
    activeContracts: 1,
    totalBookings: 178,
    status: 'inactive',
  },
  {
    id: 'SUP-007',
    name: 'TransCaucasus Transfer',
    type: 'transfer',
    country: 'Gürcüstan',
    email: 'info@tctransfer.ge',
    phone: '+995 32 225 00 00',
    rating: 4.4,
    activeContracts: 1,
    totalBookings: 67,
    status: 'active',
  },
]

const supplierRatesData = [
  {
    id: 1,
    hotel: 'Hilton Istanbul',
    roomType: 'Standard',
    season: 'Yüksək Sezon',
    ourRate: 180,
    competitor1: 195,
    competitor2: 188,
    competitor3: 192,
    commission: 12,
  },
  {
    id: 2,
    hotel: 'Hilton Istanbul',
    roomType: 'Deluxe',
    season: 'Yüksək Sezon',
    ourRate: 280,
    competitor1: 295,
    competitor2: 285,
    competitor3: 290,
    commission: 12,
  },
  {
    id: 3,
    hotel: 'Rixos Premium',
    roomType: 'All Inclusive',
    season: 'Yüksək Sezon',
    ourRate: 450,
    competitor1: 480,
    competitor2: 465,
    competitor3: 470,
    commission: 15,
  },
  {
    id: 4,
    hotel: 'Marriott Tbilisi',
    roomType: 'Standard',
    season: 'Aşağı Sezon',
    ourRate: 120,
    competitor1: 115,
    competitor2: 125,
    competitor3: 118,
    commission: 10,
  },
  {
    id: 5,
    hotel: 'JW Marriott Dubai',
    roomType: 'Suite',
    season: 'Yüksək Sezon',
    ourRate: 650,
    competitor1: 680,
    competitor2: 660,
    competitor3: 675,
    commission: 14,
  },
  {
    id: 6,
    hotel: 'Four Seasons Paris',
    roomType: 'Deluxe',
    season: 'Orta Sezon',
    ourRate: 520,
    competitor1: 510,
    competitor2: 530,
    competitor3: 525,
    commission: 11,
  },
]

const supplierContractsData = [
  {
    id: 'CTR-001',
    supplier: 'Turkish Airlines',
    title: '2024 Kommissiya Müqaviləsi',
    type: 'commission',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    value: 50000,
    commission: 8,
    status: 'active',
  },
  {
    id: 'CTR-002',
    supplier: 'Hilton Hotels',
    title: 'Korporativ Tariflər 2024',
    type: 'rate',
    startDate: '2024-01-01',
    endDate: '2024-06-30',
    value: 120000,
    commission: 12,
    status: 'active',
  },
  {
    id: 'CTR-003',
    supplier: 'AZAL',
    title: 'Agent Müqaviləsi',
    type: 'agent',
    startDate: '2023-07-01',
    endDate: '2024-06-30',
    value: 85000,
    commission: 7,
    status: 'expiring',
  },
  {
    id: 'CTR-004',
    supplier: 'Rixos Hotels',
    title: 'Yay Sezonu 2024',
    type: 'seasonal',
    startDate: '2024-05-01',
    endDate: '2024-09-30',
    value: 200000,
    commission: 15,
    status: 'pending',
  },
  {
    id: 'CTR-005',
    supplier: 'Emirates',
    title: 'Premium Partner',
    type: 'commission',
    startDate: '2024-01-01',
    endDate: '2025-12-31',
    value: 180000,
    commission: 10,
    status: 'active',
  },
  {
    id: 'CTR-006',
    supplier: 'Pegasus Airlines',
    title: 'Köhnə Müqavilə',
    type: 'commission',
    startDate: '2023-01-01',
    endDate: '2023-12-31',
    value: 35000,
    commission: 5,
    status: 'expired',
  },
]

const b2bAgentsData = [
  {
    id: 'AGT-001',
    name: 'Silk Road Travel',
    contact: 'Rəşad Əliyev',
    email: 'rashad@silkroadtravel.az',
    phone: '+994 50 555 1234',
    location: 'Bakı',
    tier: 'Gold',
    creditLimit: 50000,
    creditUsed: 32500,
    totalBookings: 156,
    thisMonth: 12,
    commission: 8.5,
    rating: 4.8,
    status: 'active',
    lastActivity: '2 saat əvvəl',
  },
  {
    id: 'AGT-002',
    name: 'Azerbaijan Tours',
    contact: 'Nigar Məmmədova',
    email: 'nigar@aztours.az',
    phone: '+994 55 444 5678',
    location: 'Gəncə',
    tier: 'Silver',
    creditLimit: 30000,
    creditUsed: 8500,
    totalBookings: 89,
    thisMonth: 7,
    commission: 7,
    rating: 4.5,
    status: 'active',
    lastActivity: '1 gün əvvəl',
  },
  {
    id: 'AGT-003',
    name: 'Caspian Adventures',
    contact: 'Elvin Hüseynov',
    email: 'elvin@caspianadv.az',
    phone: '+994 70 333 9876',
    location: 'Bakı',
    tier: 'Platinum',
    creditLimit: 100000,
    creditUsed: 45000,
    totalBookings: 312,
    thisMonth: 23,
    commission: 10,
    rating: 4.9,
    status: 'active',
    lastActivity: '30 dəq əvvəl',
  },
  {
    id: 'AGT-004',
    name: 'Mountain View Tours',
    contact: 'Aynur Quliyeva',
    email: 'aynur@mvtours.az',
    phone: '+994 77 222 4567',
    location: 'Şəki',
    tier: 'Bronze',
    creditLimit: 15000,
    creditUsed: 14200,
    totalBookings: 45,
    thisMonth: 3,
    commission: 5.5,
    rating: 4.2,
    status: 'warning',
    lastActivity: '3 gün əvvəl',
  },
  {
    id: 'AGT-005',
    name: 'Black Sea Holidays',
    contact: 'Vüsal İsmayılov',
    email: 'vusal@blacksea.az',
    phone: '+994 51 666 7890',
    location: 'Lənkəran',
    tier: 'Silver',
    creditLimit: 25000,
    creditUsed: 0,
    totalBookings: 67,
    thisMonth: 0,
    commission: 7,
    rating: 4.3,
    status: 'inactive',
    lastActivity: '2 həftə əvvəl',
  },
]

const b2bCreditData = {
  creditLimits: [
    {
      id: 'AGT-001',
      agent: 'Silk Road Travel',
      limit: 50000,
      used: 32500,
      available: 17500,
      status: 'normal',
      tier: 'Gold',
      lastPayment: '12 May 2024',
      paymentDue: '25 May 2024',
    },
    {
      id: 'AGT-002',
      agent: 'Azerbaijan Tours',
      limit: 30000,
      used: 8500,
      available: 21500,
      status: 'normal',
      tier: 'Silver',
      lastPayment: '10 May 2024',
      paymentDue: '28 May 2024',
    },
    {
      id: 'AGT-003',
      agent: 'Caspian Adventures',
      limit: 100000,
      used: 45000,
      available: 55000,
      status: 'normal',
      tier: 'Platinum',
      lastPayment: '15 May 2024',
      paymentDue: '30 May 2024',
    },
    {
      id: 'AGT-004',
      agent: 'Mountain View Tours',
      limit: 15000,
      used: 14200,
      available: 800,
      status: 'critical',
      tier: 'Bronze',
      lastPayment: '5 May 2024',
      paymentDue: '20 May 2024',
    },
    {
      id: 'AGT-005',
      agent: 'Gabala Travel',
      limit: 40000,
      used: 35000,
      available: 5000,
      status: 'warning',
      tier: 'Gold',
      lastPayment: '8 May 2024',
      paymentDue: '22 May 2024',
    },
  ],
  transactions: [
    {
      id: 'TRX-001',
      agent: 'Silk Road Travel',
      type: 'usage',
      amount: 5200,
      description: 'Rezervasiya #BK-2024-0542',
      date: '15 May 2024 14:30',
      status: 'completed',
    },
    {
      id: 'TRX-002',
      agent: 'Caspian Adventures',
      type: 'payment',
      amount: 12000,
      description: 'Kredit ödənişi',
      date: '15 May 2024 11:20',
      status: 'completed',
    },
    {
      id: 'TRX-003',
      agent: 'Mountain View Tours',
      type: 'usage',
      amount: 3400,
      description: 'Rezervasiya #BK-2024-0541',
      date: '14 May 2024 16:45',
      status: 'completed',
    },
    {
      id: 'TRX-004',
      agent: 'Azerbaijan Tours',
      type: 'limit_increase',
      amount: 10000,
      description: 'Kredit limiti artırıldı',
      date: '14 May 2024 10:00',
      status: 'completed',
    },
    {
      id: 'TRX-005',
      agent: 'Gabala Travel',
      type: 'payment',
      amount: 8000,
      description: 'Kredit ödənişi - Gecikmiş',
      date: '13 May 2024 09:15',
      status: 'late',
    },
  ],
}

const b2cData = {
  analytics: {
    visitors: { value: 12458, change: 15.2 },
    pageViews: { value: 45678, change: 8.7 },
    bookings: { value: 234, change: 12.4 },
    conversion: { value: 1.88, change: 0.3 },
    avgOrderValue: { value: 1850, change: 5.2 },
    bounceRate: { value: 42.5, change: -3.1 },
  },
  popularDestinations: [
    { name: 'İstanbul, Türkiyə', views: 3456, bookings: 89, conversion: 2.57, trend: 'up' },
    { name: 'Dubai, BƏƏ', views: 2890, bookings: 67, conversion: 2.32, trend: 'up' },
    { name: 'Roma, İtaliya', views: 2345, bookings: 45, conversion: 1.92, trend: 'down' },
    { name: 'Paris, Fransa', views: 2123, bookings: 52, conversion: 2.45, trend: 'up' },
    { name: 'Antalya, Türkiyə', views: 1987, bookings: 78, conversion: 3.92, trend: 'up' },
  ],
  recentOnlineBookings: [
    {
      id: 'ONL-001',
      customer: 'Səbinə Əliyeva',
      email: 'sabina@email.com',
      destination: 'İstanbul',
      package: 'İstanbul 4 Gecə',
      amount: 1450,
      date: '15 May 2024 18:45',
      status: 'paid',
    },
    {
      id: 'ONL-002',
      customer: 'Orxan Məmmədov',
      email: 'orxan@email.com',
      destination: 'Dubai',
      package: 'Dubai Premium 5 Gecə',
      amount: 2890,
      date: '15 May 2024 16:20',
      status: 'pending',
    },
    {
      id: 'ONL-003',
      customer: 'Günel Həsənova',
      email: 'gunel@email.com',
      destination: 'Roma',
      package: 'Roma Klassik 3 Gecə',
      amount: 1680,
      date: '15 May 2024 14:10',
      status: 'paid',
    },
    {
      id: 'ONL-004',
      customer: 'Tural İbrahimov',
      email: 'tural@email.com',
      destination: 'Antalya',
      package: 'Antalya All-Inclusive 7 Gecə',
      amount: 2150,
      date: '15 May 2024 11:30',
      status: 'cancelled',
    },
  ],
  topSearches: [
    { query: 'İstanbul turları', count: 456 },
    { query: 'Dubai vizası', count: 389 },
    { query: 'Yay tətili paketləri', count: 345 },
    { query: 'Balı moon turları', count: 234 },
    { query: 'Avropa turları', count: 198 },
  ],
}

const aiRecommendationsData = {
  aiInsights: [
    {
      id: 1,
      type: 'opportunity',
      title: 'İstanbul turlarında artım potensialı',
      description: 'Son 2 həftədə İstanbul turlarına maraq 35% artıb. Əlavə paketlər təklif etməyi tövsiyə edirik.',
      impact: 'high',
      potential: '15,000 AZN',
      confidence: 89,
      action: 'Yeni paket yarat',
      category: 'Satış',
    },
    {
      id: 2,
      type: 'warning',
      title: 'Antalya otel qiymətləri artacaq',
      description: 'Təchizatçı datasına əsasən, iyun ayında Antalya otel qiymətləri 20% artacaq. Erkən rezervasiyalar tövsiyə olunur.',
      impact: 'medium',
      potential: 'Xərc qənaəti',
      confidence: 76,
      action: 'Erkən rezervasiya',
      category: 'Təchizat',
    },
    {
      id: 3,
      type: 'customer',
      title: 'VIP müştəri seqmenti aktivləşmə fürsəti',
      description: '45 VIP müştəri son 3 aydır rezervasiya etməyib. Xüsusi təklif kampaniyası ilə yenidən cəlb etmək mümkündür.',
      impact: 'high',
      potential: '28,000 AZN',
      confidence: 82,
      action: 'Kampaniya başlat',
      category: 'CRM',
    },
    {
      id: 4,
      type: 'efficiency',
      title: 'Viza prosesini optimallaşdır',
      description: 'Viza müraciətlərinin orta emal müddəti 5 gündür. Avtomatlaşdırma ilə 2 günə endirmək mümkündür.',
      impact: 'medium',
      potential: 'Vaxt qənaəti',
      confidence: 91,
      action: 'Prosesi yenilə',
      category: 'Əməliyyat',
    },
  ],
  pricingRecommendations: [
    {
      package: 'İstanbul Klassik 4 Gecə',
      currentPrice: 1450,
      suggestedPrice: 1580,
      reason: 'Tələb artımı və rəqabət analizi',
      expectedIncrease: '+9%',
      confidence: 85,
    },
    {
      package: 'Dubai Premium 5 Gecə',
      currentPrice: 2890,
      suggestedPrice: 2750,
      reason: 'Mövsüm endirim strategiyası',
      expectedIncrease: '+15% konversiya',
      confidence: 78,
    },
    {
      package: 'Roma-Florensiya 6 Gecə',
      currentPrice: 2500,
      suggestedPrice: 2650,
      reason: 'Aşağı təklif, yüksək tələb',
      expectedIncrease: '+6%',
      confidence: 72,
    },
  ],
  customerSegmentInsights: [
    {
      segment: 'Honeymoon Cütlükləri',
      size: 156,
      avgSpend: 3200,
      recommendation: 'Premium romantik paketlər təklif edin',
      trend: 'up',
    },
    {
      segment: 'Ailə Turizmi',
      size: 312,
      avgSpend: 2100,
      recommendation: 'Uşaq-dostu aktivitələr əlavə edin',
      trend: 'up',
    },
    {
      segment: 'İş Səfərləri',
      size: 89,
      avgSpend: 1800,
      recommendation: 'VIP transfer və otel yüksəltməsi',
      trend: 'stable',
    },
    {
      segment: 'Qrup Turları',
      size: 67,
      avgSpend: 1450,
      recommendation: 'Erkən rezervasiya endirimi verin',
      trend: 'down',
    },
  ],
  summary: {
    activeRecommendations: 4,
    potentialRevenue: 43000,
    averageConfidence: 84.5,
    lastAnalysis: '2 saat',
  },
}

const settingsUsersData = {
  users: [
    {
      id: 'USR-001',
      name: 'Anar Kərimov',
      email: 'anar@tourerp.az',
      phone: '+994 50 555 1234',
      role: 'admin',
      department: 'İdarəetmə',
      status: 'active',
      lastLogin: '15 May 2024 14:30',
      avatar: '/avatars/anar.jpg',
    },
    {
      id: 'USR-002',
      name: 'Nigar Əliyeva',
      email: 'nigar@tourerp.az',
      phone: '+994 55 444 5678',
      role: 'manager',
      department: 'Satış',
      status: 'active',
      lastLogin: '15 May 2024 12:15',
      avatar: '/avatars/nigar.jpg',
    },
    {
      id: 'USR-003',
      name: 'Elvin Hüseynov',
      email: 'elvin@tourerp.az',
      phone: '+994 70 333 9876',
      role: 'agent',
      department: 'Satış',
      status: 'active',
      lastLogin: '15 May 2024 09:45',
      avatar: '/avatars/elvin.jpg',
    },
    {
      id: 'USR-004',
      name: 'Leyla Məmmədova',
      email: 'leyla@tourerp.az',
      phone: '+994 77 222 4567',
      role: 'agent',
      department: 'Əməliyyatlar',
      status: 'active',
      lastLogin: '14 May 2024 16:20',
      avatar: '/avatars/leyla.jpg',
    },
    {
      id: 'USR-005',
      name: 'Vüsal İsmayılov',
      email: 'vusal@tourerp.az',
      phone: '+994 51 666 7890',
      role: 'accountant',
      department: 'Maliyyə',
      status: 'inactive',
      lastLogin: '10 May 2024 11:00',
      avatar: '/avatars/vusal.jpg',
    },
  ],
  roles: [
    {
      id: 'admin',
      name: 'Administrator',
      description: 'Tam sistem erişimi',
      color: 'bg-primary/10 text-primary',
      userCount: 1,
    },
    {
      id: 'manager',
      name: 'Menecer',
      description: 'Əməliyyat və hesabat erişimi',
      color: 'bg-purple-500/10 text-purple-500',
      userCount: 2,
    },
    {
      id: 'agent',
      name: 'Agent',
      description: 'Rezervasiya və müştəri erişimi',
      color: 'bg-blue-500/10 text-blue-500',
      userCount: 4,
    },
    {
      id: 'accountant',
      name: 'Mühasib',
      description: 'Maliyyə və faktura erişimi',
      color: 'bg-green-500/10 text-green-500',
      userCount: 1,
    },
  ],
  permissions: [
    { id: 'bookings', label: 'Rezervasiyalar', modules: ['view', 'create', 'edit', 'delete'] },
    { id: 'customers', label: 'Müştərilər', modules: ['view', 'create', 'edit', 'delete'] },
    { id: 'suppliers', label: 'Təchizatçılar', modules: ['view', 'create', 'edit', 'delete'] },
    { id: 'invoices', label: 'Fakturalar', modules: ['view', 'create', 'edit', 'delete'] },
    { id: 'reports', label: 'Hesabatlar', modules: ['view', 'export'] },
    { id: 'settings', label: 'Parametrlər', modules: ['view', 'edit'] },
  ],
}

function getReferenceDate() {
  const bookings = listBookings()
  const latestDate = bookings[0]?.booking_date
  return latestDate ? new Date(latestDate) : new Date()
}

function monthsBetween(reference: Date, compareTo: Date) {
  return (reference.getFullYear() - compareTo.getFullYear()) * 12 + (reference.getMonth() - compareTo.getMonth())
}

function isCorporateCustomer(name: string) {
  return ['MMC', 'LLC', 'LTD', 'INC'].some((marker) => name.toUpperCase().includes(marker))
}

function isWithinMonths(reference: Date, compareTo: Date, months: number) {
  return monthsBetween(reference, compareTo) <= months
}

function buildCustomerOverview() {
  const customers = listCustomers()
  const bookings = listBookings()
  const referenceDate = getReferenceDate()

  return customers.map((customer) => {
    const customerBookings = bookings.filter((booking) => booking.customer_id === customer.id)
    const totalBookings = customerBookings.length
    const totalSpent = customerBookings.reduce((sum, booking) => sum + booking.amount, 0)
    const lastBooking = customerBookings[0]?.booking_date ?? customer.created_at
    const lastBookingDate = new Date(lastBooking)

    let segment: 'vip' | 'corporate' | 'regular' = 'regular'
    if (isCorporateCustomer(customer.name)) {
      segment = 'corporate'
    } else if ((totalSpent >= 30000 || totalBookings >= 5) && isWithinMonths(referenceDate, lastBookingDate, 6)) {
      segment = 'vip'
    }

    const status = customer.status === 'inactive' || monthsBetween(referenceDate, lastBookingDate) > 12 ? 'inactive' : 'active'

    return {
      id: `C-${String(customer.id).padStart(3, '0')}`,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      segment,
      totalBookings,
      totalSpent,
      lastBooking,
      status,
    }
  })
}

export function getCustomersPageData() {
  return buildCustomerOverview()
}

export function getCustomerSegmentsPageData() {
  const customers = buildCustomerOverview()
  const definitions = [
    {
      id: 'vip',
      name: 'VIP Müştərilər',
      description: 'Yüksək xərc edən loyal müştərilər',
      color: 'warning',
      growth: 15.2,
      criteria: ['Ümumi xərc > 30,000 AZN', '5+ rezervasiya', 'Son 6 ayda aktiv'],
    },
    {
      id: 'corporate',
      name: 'Korporativ',
      description: 'Şirkət və təşkilatlar',
      color: 'primary',
      growth: 22.5,
      criteria: ['Şirkət hesabı', 'Müqavilə mövcud', 'Aylıq minimum sifarişlər'],
    },
    {
      id: 'regular',
      name: 'Standart',
      description: 'Daimi müştərilər',
      color: 'muted',
      growth: 8.3,
      criteria: ['2+ rezervasiya', 'VIP və korporativ deyil', 'Son 12 ayda aktiv'],
    },
    {
      id: 'new',
      name: 'Yeni Müştərilər',
      description: 'İlk dəfə rezervasiya edənlər',
      color: 'success',
      growth: 35.8,
      criteria: ['0-1 rezervasiya', 'İlkin mərhələ müştərisi', 'Ayrı onboarding kampaniyası üçün uyğun'],
    },
  ] as const

  const corporateCustomers = customers.filter((customer) => customer.segment === 'corporate')
  const vipCustomers = customers.filter(
    (customer) => customer.segment === 'vip' && !corporateCustomers.some((item) => item.id === customer.id),
  )
  const regularCustomers = customers.filter(
    (customer) =>
      customer.segment === 'regular' &&
      customer.totalBookings >= 2 &&
      !corporateCustomers.some((item) => item.id === customer.id) &&
      !vipCustomers.some((item) => item.id === customer.id),
  )
  const assignedCustomerIds = new Set(
    [...corporateCustomers, ...vipCustomers, ...regularCustomers].map((customer) => customer.id),
  )
  const newCustomers = customers.filter((customer) => !assignedCustomerIds.has(customer.id))

  const segmentedCustomers = {
    new: newCustomers,
    corporate: corporateCustomers,
    vip: vipCustomers,
    regular: regularCustomers,
  } as const

  return definitions.map((definition) => {
    const segmentCustomers = segmentedCustomers[definition.id]

    const totalRevenue = segmentCustomers.reduce((sum, customer) => sum + customer.totalSpent, 0)
    const customerCount = segmentCustomers.length

    return {
      ...definition,
      customers: customerCount,
      totalRevenue,
      avgSpending: customerCount > 0 ? Math.round(totalRevenue / customerCount) : 0,
    }
  })
}

export function getDashboardPageData() {
  const bookings = listBookings()
  const customers = listCustomers()
  const referenceDate = getReferenceDate()

  const activeMonthSales = bookings
    .filter((booking) => {
      const bookingDate = new Date(booking.booking_date)
      return bookingDate.getMonth() === referenceDate.getMonth() && bookingDate.getFullYear() === referenceDate.getFullYear()
    })
    .reduce((sum, booking) => sum + booking.amount, 0)

  const activeMonthCustomerCount = customers.filter((customer) => {
    const createdAt = new Date(customer.created_at)
    return createdAt.getMonth() === referenceDate.getMonth() && createdAt.getFullYear() === referenceDate.getFullYear()
  }).length

  const averageCheck = bookings.length > 0 ? bookings.reduce((sum, booking) => sum + booking.amount, 0) / bookings.length : 0

  const recentBookings = bookings.slice(0, 5).map((booking) => ({
    id: booking.id,
    booking_number: booking.booking_number,
    customer: booking.customer_name,
    type: booking.service_type,
    destination: booking.destination,
    date: new Date(booking.booking_date).toLocaleDateString('az-AZ', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    amount: booking.amount,
    status: booking.status,
  }))

  const monthlySales = monthLabels.map((month, index) => {
    const monthBookings = bookings.filter((booking) => new Date(booking.booking_date).getMonth() === index)
    return {
      month,
      sales: monthBookings.reduce((sum, booking) => sum + booking.amount, 0),
      bookings: monthBookings.length,
    }
  })

  return {
    summary: {
      monthlySales: { value: activeMonthSales, change: 0, label: 'keçən aydan' },
      activeBookings: { value: bookings.filter((booking) => booking.status !== 'cancelled').length, change: 8.2, label: 'keçən aydan' },
      newCustomers: { value: activeMonthCustomerCount, change: 0, label: 'keçən aydan' },
      averageCheck: { value: Math.round(averageCheck), change: 0, label: 'keçən aydan' },
    },
    salesTrend: monthlySales,
    salesTrendYear: new Date().getFullYear(),
    topDestinations: getTopDestinationsFromBookings(bookings),
    recentBookings,
    notifications: getDashboardNotifications(),
  }
}

function getExchangeRates() {
  return listMutablePageData('exchange-rates') as Array<{
    code: string
    name: string
    symbol: string
    rateToAZN: number
    inverseRate: number
    updatedAt: string
    source: string
  }>
}

function getExpenseCategoryFromService(serviceType: string) {
  if (serviceType === 'flight') return 'flights'
  if (serviceType === 'hotel') return 'hotels'
  if (serviceType === 'transfer') return 'transport'
  return 'other'
}

function getExpenseCategoryLabel(category: string) {
  return {
    flights: 'Aviabiletlər',
    hotels: 'Otellər',
    transport: 'Nəqliyyat',
    meals: 'Yemək',
    staff: 'İşçi xərcləri',
    other: 'Digər',
  }[category] ?? 'Digər'
}

function getExpenseCategories() {
  return [
    { id: 'flights', name: 'Aviabiletlər', iconKey: 'Plane', color: 'bg-blue-500/10 text-blue-500' },
    { id: 'hotels', name: 'Otellər', iconKey: 'Building', color: 'bg-purple-500/10 text-purple-500' },
    { id: 'transport', name: 'Nəqliyyat', iconKey: 'Car', color: 'bg-green-500/10 text-green-500' },
    { id: 'meals', name: 'Yemək', iconKey: 'Utensils', color: 'bg-orange-500/10 text-orange-500' },
    { id: 'staff', name: 'İşçi xərcləri', iconKey: 'Users', color: 'bg-pink-500/10 text-pink-500' },
    { id: 'other', name: 'Digər', iconKey: 'Receipt', color: 'bg-slate-500/10 text-slate-500' },
  ]
}

function getBookingCostAmount(booking: ReturnType<typeof listBookings>[number]) {
  const pricing = (booking.metadata?.pricing ?? {}) as { cost_amount?: number }
  return pricing.cost_amount ?? booking.package?.total_cost ?? 0
}

function getBookingExpenseEntries() {
  const bookings = listBookings()

  return bookings
    .filter((booking) => getBookingCostAmount(booking) > 0)
    .map((booking) => ({
      id: `BKEXP-${booking.id}`,
      description: `${booking.customer_name} üçün booking maya dəyəri`,
      category: getExpenseCategoryFromService(booking.service_type),
      amount: getBookingCostAmount(booking),
      currency: 'AZN',
      originalAmount: getBookingCostAmount(booking),
      exchangeRate: 1,
      date: booking.booking_date,
      booking: booking.booking_number,
      supplier: booking.package?.name ?? booking.destination,
      status: booking.status === 'cancelled' ? 'rejected' : booking.status === 'pending' ? 'pending' : 'approved',
      notes: 'Rezervasiya maya dəyərindən avtomatik yaradılıb',
      createdAt: booking.created_at,
      source: 'booking',
    }))
}

function getAllExpenseEntries() {
  const manualExpenses = (listMutablePageData('expenses') as Array<{
    id: string
    description: string
    category: string
    amount: number
    currency: string
    originalAmount: number
    exchangeRate: number
    date: string
    booking: string
    supplier: string
    status: string
    notes?: string | null
    createdAt: string
  }>).map((expense) => ({
    ...expense,
    source: 'manual' as const,
  }))

  return [...manualExpenses, ...getBookingExpenseEntries()].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
}

function getFinanceExpensesPageData() {
  const referenceDate = getReferenceDate()
  const expenses = getAllExpenseEntries()
  const monthExpenses = expenses.filter((expense) => {
    const date = new Date(expense.date)
    return (
      date.getMonth() === referenceDate.getMonth() &&
      date.getFullYear() === referenceDate.getFullYear() &&
      expense.status !== 'rejected'
    )
  })

  const monthlySummary = monthExpenses.reduce(
    (summary, expense) => {
      const amount = expense.amount
      summary.total += amount
      summary[expense.category as keyof typeof summary] += amount
      return summary
    },
    { total: 0, flights: 0, hotels: 0, transport: 0, meals: 0, staff: 0, other: 0 },
  )

  return {
    expenseCategories: getExpenseCategories(),
    expenses,
    monthlySummary,
    exchangeRates: getExchangeRates(),
  }
}

function calculateGrowth(current: number, previous: number) {
  if (previous <= 0) {
    return current > 0 ? 100 : 0
  }
  return Number((((current - previous) / previous) * 100).toFixed(1))
}

function getProfitLossPageData() {
  const bookings = listBookings().filter((booking) => booking.status !== 'cancelled')
  const expenses = getAllExpenseEntries().filter((expense) => expense.status !== 'rejected')
  const referenceDate = getReferenceDate()
  const referenceYear = referenceDate.getFullYear()
  const previousYear = referenceYear - 1

  const monthlyData = monthLabels.map((month, index) => {
    const monthRevenue = bookings
      .filter((booking) => {
        const date = new Date(booking.booking_date)
        return date.getFullYear() === referenceYear && date.getMonth() === index
      })
      .reduce((sum, booking) => sum + booking.amount, 0)

    const monthExpenses = expenses
      .filter((expense) => {
        const date = new Date(expense.date)
        return date.getFullYear() === referenceYear && date.getMonth() === index
      })
      .reduce((sum, expense) => sum + expense.amount, 0)

    return {
      month,
      revenue: monthRevenue,
      expenses: monthExpenses,
      profit: monthRevenue - monthExpenses,
    }
  })

  const totalRevenue = monthlyData.reduce((sum, item) => sum + item.revenue, 0)
  const totalExpenses = monthlyData.reduce((sum, item) => sum + item.expenses, 0)
  const bookingCosts = bookings
    .filter((booking) => new Date(booking.booking_date).getFullYear() === referenceYear)
    .reduce((sum, booking) => sum + getBookingCostAmount(booking), 0)
  const manualExpenses = (listMutablePageData('expenses') as Array<{ amount: number; date: string; status: string; category: string }>)
    .filter((expense) => new Date(expense.date).getFullYear() === referenceYear && expense.status !== 'rejected')
    .reduce((sum, expense) => sum + expense.amount, 0)

  const previousRevenue = bookings
    .filter((booking) => new Date(booking.booking_date).getFullYear() === previousYear)
    .reduce((sum, booking) => sum + booking.amount, 0)
  const previousExpenses = expenses
    .filter((expense) => new Date(expense.date).getFullYear() === previousYear)
    .reduce((sum, expense) => sum + expense.amount, 0)

  const categories = [
    { key: 'tour', label: 'Turlar' },
    { key: 'flight', label: 'Aviabiletlər' },
    { key: 'hotel', label: 'Otellər' },
    { key: 'transfer', label: 'Transfer' },
  ]

  const categoryBreakdown = categories.map((category) => {
    const categoryBookings = bookings.filter((booking) => booking.service_type === category.key)
    const revenue = categoryBookings.reduce((sum, booking) => sum + booking.amount, 0)
    const bookingExpense = categoryBookings.reduce((sum, booking) => sum + getBookingCostAmount(booking), 0)
    const extraExpense = (listMutablePageData('expenses') as Array<{ amount: number; category: string; status: string }>)
      .filter((expense) => expense.status !== 'rejected' && getExpenseCategoryFromService(category.key) === expense.category)
      .reduce((sum, expense) => sum + expense.amount, 0)
    const categoryExpenses = bookingExpense + extraExpense
    const profit = revenue - categoryExpenses

    return {
      category: category.label,
      revenue,
      expenses: categoryExpenses,
      profit,
      margin: revenue > 0 ? Number(((profit / revenue) * 100).toFixed(1)) : 0,
    }
  }).filter((item) => item.revenue > 0 || item.expenses > 0)

  const grossProfit = totalRevenue - bookingCosts
  const netProfit = totalRevenue - totalExpenses

  return {
    monthlyData,
    categoryBreakdown,
    summary: {
      totalRevenue,
      totalExpenses,
      grossProfit,
      netProfit,
      profitMargin: totalRevenue > 0 ? Number(((netProfit / totalRevenue) * 100).toFixed(1)) : 0,
      revenueGrowth: calculateGrowth(totalRevenue, previousRevenue),
      expenseGrowth: calculateGrowth(totalExpenses, previousExpenses),
    },
    exchangeRates: getExchangeRates(),
    manualExpenses,
  }
}

function normalizeDestinationLabel(destination: string) {
  const parts = destination.split(',').map((part) => part.trim()).filter(Boolean)
  return parts.length > 1 ? parts[parts.length - 1] : destination
}

function getTopDestinationsFromBookings(bookings: ReturnType<typeof listBookings>) {
  const destinationMap = new Map<string, { bookings: number; revenue: number }>()

  for (const booking of bookings) {
    if (booking.status === 'cancelled') continue

    const key = normalizeDestinationLabel(booking.destination)
    const existing = destinationMap.get(key) ?? { bookings: 0, revenue: 0 }
    existing.bookings += 1
    existing.revenue += booking.amount
    destinationMap.set(key, existing)
  }

  const destinations = [...destinationMap.entries()]
    .map(([destination, value]) => ({
      destination,
      bookings: value.bookings,
      revenue: value.revenue,
    }))
    .sort((a, b) => {
      if (b.bookings !== a.bookings) return b.bookings - a.bookings
      return b.revenue - a.revenue
    })
    .slice(0, 6)

  return destinations
}

function getReportsPageData() {
  const bookings = listBookings().filter((booking) => booking.status !== 'cancelled')
  const customers = listCustomers()
  const quotes = listMutablePageData('quotes') as Array<{ status: string }>
  const referenceDate = getReferenceDate()
  const referenceYear = referenceDate.getFullYear()

  const currentBookings = bookings.filter((booking) => new Date(booking.booking_date).getFullYear() === referenceYear)
  const previousBookings = bookings.filter((booking) => new Date(booking.booking_date).getFullYear() === referenceYear - 1)
  const totalRevenue = currentBookings.reduce((sum, booking) => sum + booking.amount, 0)
  const previousRevenue = previousBookings.reduce((sum, booking) => sum + booking.amount, 0)
  const averageOrderValue = currentBookings.length > 0 ? totalRevenue / currentBookings.length : 0

  const monthlySales = monthLabels.map((month, index) => {
    const monthBookings = currentBookings.filter((booking) => new Date(booking.booking_date).getMonth() === index)
    return {
      month,
      sales: monthBookings.reduce((sum, booking) => sum + booking.amount, 0),
      bookings: monthBookings.length,
    }
  }).filter((_, index) => index <= referenceDate.getMonth())

  const destinationMap = new Map<string, number>()
  for (const booking of currentBookings) {
    const key = normalizeDestinationLabel(booking.destination)
    destinationMap.set(key, (destinationMap.get(key) ?? 0) + booking.amount)
  }
  const destinationTotal = [...destinationMap.values()].reduce((sum, value) => sum + value, 0)
  const salesByDestination = [...destinationMap.entries()]
    .map(([name, value]) => ({
      name,
      value: destinationTotal > 0 ? Number(((value / destinationTotal) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  const packageMap = new Map<string, { bookings: number; revenue: number }>()
  for (const booking of currentBookings) {
    const packageName = booking.package?.name ?? 'Paket seçilməyib'
    const existing = packageMap.get(packageName) ?? { bookings: 0, revenue: 0 }
    existing.bookings += 1
    existing.revenue += booking.amount
    packageMap.set(packageName, existing)
  }
  const topPackages = [...packageMap.entries()]
    .map(([name, value]) => ({
      name,
      bookings: value.bookings,
      revenue: value.revenue,
      growth: 0,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  const segmentData = getCustomerSegmentsPageData()
  const customerSegments = segmentData.map((segment) => ({
    segment: segment.name,
    count: segment.customers,
    revenue: segment.totalRevenue,
  }))

  const activeMonthCustomerCount = customers.filter((customer) => {
    const createdAt = new Date(customer.created_at)
    return createdAt.getFullYear() === referenceYear && createdAt.getMonth() === referenceDate.getMonth()
  }).length

  return {
    summary: {
      totalSales: currentBookings.length,
      totalSalesChange: calculateGrowth(currentBookings.length, previousBookings.length),
      newCustomers: activeMonthCustomerCount,
      newCustomersChange: 0,
      averageOrderValue: Math.round(averageOrderValue),
      averageOrderValueChange: calculateGrowth(averageOrderValue, previousBookings.length > 0 ? previousRevenue / previousBookings.length : 0),
      conversionRate: quotes.length > 0 ? Number((((quotes.filter((quote) => quote.status === 'accepted').length) / quotes.length) * 100).toFixed(1)) : 0,
      conversionRateChange: 0,
    },
    salesByDestination,
    monthlySales,
    topPackages,
    customerSegments,
    reportTemplates: reportsData.reportTemplates,
    exchangeRates: getExchangeRates(),
  }
}

function getCashflowPageData() {
  const payments = listMutablePageData('payments') as Array<{
    amount: number
    date: string
    type: string
    status: string
  }>
  const expenses = getAllExpenseEntries().filter((expense) => expense.status !== 'rejected')
  const referenceDate = getReferenceDate()
  const referenceYear = referenceDate.getFullYear()

  const monthlyData = monthLabels.map((month, index) => {
    const inflow = payments
      .filter((payment) => {
        const date = new Date(payment.date)
        return date.getFullYear() === referenceYear && date.getMonth() === index && payment.status === 'completed'
      })
      .reduce((sum, payment) => sum + (payment.type === 'refund' ? -payment.amount : payment.amount), 0)

    const outflow = expenses
      .filter((expense) => {
        const date = new Date(expense.date)
        return date.getFullYear() === referenceYear && date.getMonth() === index
      })
      .reduce((sum, expense) => sum + expense.amount, 0)

    return {
      month,
      inflow,
      outflow,
      net: inflow - outflow,
    }
  })

  const totalInflow = monthlyData.reduce((sum, item) => sum + item.inflow, 0)
  const totalOutflow = monthlyData.reduce((sum, item) => sum + item.outflow, 0)
  let runningBalance = 0

  const runningData = monthlyData.map((item) => {
    runningBalance += item.net
    return { ...item, balance: runningBalance }
  })

  const recentTransactions = [
    ...payments
      .filter((payment) => payment.status === 'completed')
      .map((payment) => ({
        id: `payment-${payment.date}-${payment.amount}`,
        type: payment.type === 'refund' ? 'refund' : 'inflow',
        title: payment.type === 'refund' ? 'Geri ödəniş' : 'Ödəniş daxil olub',
        party: 'Müştəri ödənişi',
        amount: payment.type === 'refund' ? -payment.amount : payment.amount,
        date: payment.date,
      })),
    ...expenses.map((expense) => ({
      id: expense.id,
      type: 'outflow',
      title: expense.description,
      party: expense.supplier,
      amount: -expense.amount,
      date: expense.date,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8)

  return {
    monthlyData: runningData,
    summary: {
      totalInflow,
      totalOutflow,
      netCashflow: totalInflow - totalOutflow,
      closingBalance: runningData[runningData.length - 1]?.balance ?? 0,
    },
    recentTransactions,
    exchangeRates: getExchangeRates(),
    year: referenceYear,
  }
}

function getAgentReportsPageData() {
  const credits = b2bCreditData.credits
  const agents = b2bAgentsData.map((agent) => {
    const agentCredits = credits.filter((credit) => credit.agent === agent.name)
    const overdueAmount = agentCredits
      .filter((credit) => credit.status === 'overdue')
      .reduce((sum, credit) => sum + credit.used, 0)
    const utilization = agent.creditLimit > 0 ? Number(((agent.creditUsed / agent.creditLimit) * 100).toFixed(1)) : 0
    const estimatedRevenue = Math.round(agent.totalBookings * 1450)
    const commissionAmount = Math.round((estimatedRevenue * agent.commission) / 100)

    return {
      ...agent,
      utilization,
      overdueAmount,
      estimatedRevenue,
      commissionAmount,
    }
  })

  return {
    summary: {
      totalAgents: agents.length,
      activeAgents: agents.filter((agent) => agent.status === 'active').length,
      totalCreditLimit: agents.reduce((sum, agent) => sum + agent.creditLimit, 0),
      totalCreditUsed: agents.reduce((sum, agent) => sum + agent.creditUsed, 0),
      totalEstimatedRevenue: agents.reduce((sum, agent) => sum + agent.estimatedRevenue, 0),
    },
    agents,
  }
}

const pageDataMap = {
  dashboard: getDashboardPageData,
  reports: getReportsPageData,
  notifications: getNotificationsPageData,
  customers: getCustomersPageData,
  'customer-segments': getCustomerSegmentsPageData,
  tasks: () => listMutablePageData('tasks'),
  documents: () => listMutablePageData('documents'),
  visa: () => listMutablePageData('visa'),
  expenses: getFinanceExpensesPageData,
  'profit-loss': getProfitLossPageData,
  cashflow: getCashflowPageData,
  'exchange-rates': () => listMutablePageData('exchange-rates'),
  quotes: () => listMutablePageData('quotes'),
  payments: () => listMutablePageData('payments'),
  invoices: () => listMutablePageData('invoices'),
  suppliers: () => listMutablePageData('suppliers'),
  'supplier-rates': () => listMutablePageData('supplier-rates'),
  'supplier-contracts': () => listMutablePageData('supplier-contracts'),
  b2b: () => b2bAgentsData,
  'b2b-credit': () => b2bCreditData,
  b2c: () => b2cData,
  'ai-recommendations': () => aiRecommendationsData,
  'settings-users': () => settingsUsersData,
  'reports-sales': getReportsPageData,
  'reports-agents': getAgentReportsPageData,
}

export type PageDataKey = keyof typeof pageDataMap

export function getPageData(key: string) {
  const resolver = pageDataMap[key as PageDataKey]

  if (!resolver) {
    return null
  }

  return resolver()
}
