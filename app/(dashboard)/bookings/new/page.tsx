'use client'

import { useState, useEffect, type ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plane, Hotel, Car, MapPin, Plus, Trash2, CalendarIcon, Shield, Wifi } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { az } from 'date-fns/locale'

const serviceTypes = [
  { value: 'flight', label: 'Uçuş', icon: Plane },
  { value: 'hotel', label: 'Otel', icon: Hotel },
  { value: 'transfer', label: 'Transfer', icon: Car },
  { value: 'tour', label: 'Tur', icon: MapPin },
]

const segmentTypes = [
  { value: 'flight', label: 'Uçuş', icon: Plane },
  { value: 'hotel', label: 'Otel', icon: Hotel },
  { value: 'transfer', label: 'Transfer', icon: Car },
  { value: 'activity', label: 'Aktivlik', icon: MapPin },
  { value: 'insurance', label: 'Sığorta', icon: Shield },
  { value: 'roaming', label: 'Rouminq', icon: Wifi },
  { value: 'service', label: 'Digər xidmət', icon: Plus },
] as const

type ServiceSegment = {
  id: string
  type: typeof segmentTypes[number]['value']
  title: string
  description: string
  origin: string
  destination: string
  start_date: string
  end_date: string
  supplier: string
  quantity: number
  cost: number
  price: number
}

const defaultTourPackage = 'İstanbul - 7 gecə'

function createEmptySegment(type: ServiceSegment['type'] = 'service'): ServiceSegment {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    title: '',
    description: '',
    origin: '',
    destination: '',
    start_date: '',
    end_date: '',
    supplier: '',
    quantity: 1,
    cost: 0,
    price: 0,
  }
}

export default function NewBookingPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [departureDate, setDepartureDate] = useState<Date>()
  const [returnDate, setReturnDate] = useState<Date>()
  const [passengers, setPassengers] = useState([{ id: 1, name: '', passport_number: '', birth_date: '' }])
  const [serviceSegments, setServiceSegments] = useState<ServiceSegment[]>([createEmptySegment('flight')])
  const [agreementTemplate, setAgreementTemplate] = useState(
    'Müqavilə № {{booking_number}}\nMüştəri: {{customer_name}}\nTelefon: {{customer_phone}}\nE-poçt: {{customer_email}}\nPasport: {{customer_passport}}\nDestinasiya: {{destination}}\nPaket: {{package_name}}\nTarix: {{booking_date}}\nMəbləğ: {{amount}} AZN\nSərnişinlər:\n{{passengers}}\nTərtib tarixi: {{today}}'
  )

  // Paketlər üçün state
  const [packages, setPackages] = useState<Array<{
    id: number
    name: string
    description?: string | null
    destination?: string | null
    total_cost: number
    total_price: number
    items?: Array<{
      id?: string
      type: string
      title?: string
      description?: string
      cost?: number
      price?: number
    }>
  }>>([])
  const [selectedPackageId, setSelectedPackageId] = useState<string>('none')

  // Müştərilər üçün state
  const [customers, setCustomers] = useState<Array<{
    id: number
    name: string
    email?: string | null
    phone?: string | null
    passport_number?: string | null
    birth_date?: string | null
    address?: string | null
  }>>([])
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('')
  const [isNewCustomer, setIsNewCustomer] = useState(true)

  // Müştəri məlumatları üçün state
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerPassport, setCustomerPassport] = useState('')
  const [customerBirthDate, setCustomerBirthDate] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')

  // Əsas form məlumatları üçün state
  const [serviceType, setServiceType] = useState('flight')
  const [destination, setDestination] = useState('')
  const [costAmount, setCostAmount] = useState('')
  const [amount, setAmount] = useState('')
  const [flightOrigin, setFlightOrigin] = useState('')
  const [flightAirline, setFlightAirline] = useState('')
  const [flightCabinClass, setFlightCabinClass] = useState('Ekonom')
  const [flightNumber, setFlightNumber] = useState('')
  const [hotelName, setHotelName] = useState('')
  const [hotelCity, setHotelCity] = useState('')
  const [hotelRoomType, setHotelRoomType] = useState('single')
  const [hotelMealPlan, setHotelMealPlan] = useState('bb')
  const [hotelRoomCount, setHotelRoomCount] = useState(1)
  const [transferPickup, setTransferPickup] = useState('')
  const [transferDropoff, setTransferDropoff] = useState('')
  const [transferVehicleType, setTransferVehicleType] = useState('sedan')
  const [transferDate, setTransferDate] = useState('')
  const [transferTime, setTransferTime] = useState('')
  const [tourPackage, setTourPackage] = useState(defaultTourPackage)
  const [tourStartDate, setTourStartDate] = useState('')
  const [tourNotes, setTourNotes] = useState('')

  useEffect(() => {
    fetchPackages()
    fetchCustomers()
  }, [])

  // Paket seçimi zamanı formu avtomatik doldurma
  useEffect(() => {
    if (selectedPackageId && selectedPackageId !== 'none') {
      const selectedPackage = packages.find(p => p.id.toString() === selectedPackageId)
      if (selectedPackage) {
        setAmount(selectedPackage.total_price.toString())
        setCostAmount(selectedPackage.total_cost.toString())
        if (selectedPackage.destination) {
          setDestination(selectedPackage.destination)
        }
        const packageServiceType = selectedPackage.items?.[0]?.type
        if (packageServiceType === 'flight' || packageServiceType === 'hotel' || packageServiceType === 'transfer') {
          setServiceType(packageServiceType)
        } else {
          setServiceType('tour')
        }
        if (selectedPackage.items?.length) {
          setServiceSegments(
            selectedPackage.items.map((item, index) => ({
              id: item.id || `${selectedPackage.id}-${index + 1}`,
              type: (
                item.type === 'insurance' || item.type === 'roaming' || item.type === 'service'
                  ? item.type
                  : item.type === 'flight' || item.type === 'hotel' || item.type === 'transfer' || item.type === 'activity'
                    ? item.type
                    : 'service'
              ),
              title: item.title || '',
              description: item.description || '',
              origin: '',
              destination: selectedPackage.destination || '',
              start_date: '',
              end_date: '',
              supplier: '',
              quantity: 1,
              cost: item.cost || 0,
              price: item.price || 0,
            }))
          )
        }
      }
    } else {
      setAmount('')
      setCostAmount('')
      setServiceSegments([createEmptySegment(serviceType === 'tour' ? 'service' : (serviceType as ServiceSegment['type']))])
    }
  }, [selectedPackageId, packages])

  useEffect(() => {
    if (selectedPackageId !== 'none') return

    setServiceSegments((current) => {
      if (current.length !== 1 && current.some((segment) => segment.title || segment.destination || segment.origin || segment.price || segment.cost)) {
        return current
      }

      const nextType = serviceType === 'tour' ? 'service' : (serviceType as ServiceSegment['type'])
      return [{ ...createEmptySegment(nextType), type: nextType }]
    })
  }, [selectedPackageId, serviceType])

  useEffect(() => {
    if (serviceSegments.length === 0) return

    const totalCost = serviceSegments.reduce((sum, segment) => sum + (Number(segment.cost) || 0) * (Number(segment.quantity) || 1), 0)
    const totalPrice = serviceSegments.reduce((sum, segment) => sum + (Number(segment.price) || 0) * (Number(segment.quantity) || 1), 0)

    if (totalCost > 0) {
      setCostAmount(totalCost.toString())
    }
    if (totalPrice > 0) {
      setAmount(totalPrice.toString())
    }
  }, [serviceSegments])

  useEffect(() => {
    if (isNewCustomer) return

    const selectedCustomer = customers.find((customer) => customer.id.toString() === selectedCustomerId)
    if (!selectedCustomer) return

    setCustomerName(selectedCustomer.name)
    setCustomerEmail(selectedCustomer.email ?? '')
    setCustomerPhone(selectedCustomer.phone ?? '')
    setCustomerPassport(selectedCustomer.passport_number ?? '')
    setCustomerBirthDate(selectedCustomer.birth_date ?? '')
    setCustomerAddress(selectedCustomer.address ?? '')
  }, [customers, isNewCustomer, selectedCustomerId])

  const fetchPackages = async () => {
    try {
      const response = await fetch('/api/packages', {
        headers: { 'Accept': 'application/json' },
      })
      if (response.ok) {
        const data = await response.json()
        setPackages(data)
      }
    } catch (error) {
      console.error('Paketləri yükləmə xətası:', error)
    }
  }

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers', {
        headers: { 'Accept': 'application/json' },
      })
      if (response.ok) {
        const data = await response.json()
        setCustomers(data)
      }
    } catch (error) {
      console.error('Müştəriləri yükləmə xətası:', error)
    }
  }

  const handleCreateBooking = async () => {
    const bookingDate = serviceType === 'transfer'
      ? transferDate
      : serviceType === 'tour'
      ? tourStartDate
      : departureDate

    const destinationValue = serviceType === 'flight'
      ? destination
      : serviceType === 'hotel'
      ? hotelCity || hotelName
      : serviceType === 'transfer'
      ? `${transferPickup}${transferDropoff ? ' → ' + transferDropoff : ''}`
      : tourPackage

    // Müştəri məlumatlarının doğruluğunu yoxla
    if (isNewCustomer) {
      if (!customerName) {
        alert('Zəhmət olmasa müştəri adını daxil edin')
        return
      }
    } else {
      if (!selectedCustomerId) {
        alert('Zəhmət olmasa mövcud müştərini seçin')
        return
      }
    }

    // Paket seçilməyibsə xidmət növü və əlaqəli sahələri yoxla
    const hasPackageSelected = selectedPackageId && selectedPackageId !== 'none'
    
    if (!hasPackageSelected) {
      if (!serviceType) {
        alert('Zəhmət olmasa xidmət növünü seçin')
        return
      }
      
      if (!destinationValue || !amount || !bookingDate) {
        alert('Zəhmət olmasa bütün vacib sahələri doldurun')
        return
      }

      if (serviceType === 'transfer' && (!transferPickup || !transferDropoff || !transferDate || !transferTime)) {
        alert('Zəhmət olmasa transferin bütün məlumatlarını daxil edin')
        return
      }

      if (serviceType === 'hotel' && !hotelName) {
        alert('Zəhmət olmasa otel adını daxil edin')
        return
      }
    } else {
      // Paket seçilibsə minimum məlumatları yoxla
      if (!amount || !bookingDate) {
        alert('Zəhmət olmasa məbləği və tarixi daxil edin')
        return
      }
    }

    setIsLoading(true)
    try {
      const formattedDate = bookingDate ?
        (typeof bookingDate === 'string' ? bookingDate : format(bookingDate, 'yyyy-MM-dd'))
        : null
      const selectedPackage = selectedPackageId && selectedPackageId !== 'none'
        ? packages.find((pkg) => pkg.id.toString() === selectedPackageId)
        : null

      const pricing = {
        cost_amount: costAmount ? parseFloat(costAmount) : 0,
        sale_amount: parseFloat(amount),
      }

      const normalizedSegments = serviceSegments.map((segment) => ({
        ...segment,
        quantity: Number(segment.quantity) || 1,
        cost: Number(segment.cost) || 0,
        price: Number(segment.price) || 0,
      }))

      const requestBody: any = {
        booking_date: formattedDate,
        amount: parseFloat(amount),
        status: 'pending',
        service_segments: normalizedSegments,
        agreement_template: agreementTemplate,
        passengers: passengers.filter(p => p.name && p.passport_number && p.birth_date),
        metadata: {
          pricing,
          customer_snapshot: {
            id: isNewCustomer ? null : Number(selectedCustomerId),
            name: customerName || null,
            email: customerEmail || null,
            phone: customerPhone || null,
            passport_number: customerPassport || null,
            birth_date: customerBirthDate || null,
            address: customerAddress || null,
          },
          package_snapshot: selectedPackage
            ? {
                id: selectedPackage.id,
                name: selectedPackage.name,
                description: selectedPackage.description ?? null,
                destination: selectedPackage.destination ?? null,
                items: selectedPackage.items ?? [],
                total_cost: selectedPackage.total_cost,
                total_price: selectedPackage.total_price,
              }
            : null,
          service_details: {
            flightOrigin,
            flightAirline,
            flightCabinClass,
            flightNumber,
            hotelName,
            hotelCity,
            hotelRoomType,
            hotelMealPlan,
            hotelRoomCount,
            transferPickup,
            transferDropoff,
            transferVehicleType,
            transferDate,
            transferTime,
            tourPackage,
            tourStartDate,
            tourNotes,
            returnDate: returnDate ? format(returnDate, 'yyyy-MM-dd') : null,
          },
          service_segments: normalizedSegments,
        },
      }

      // Paket seçilməyibsə xidmət növü və təyinatı əlavə et
      if (!hasPackageSelected) {
        requestBody.service_type = serviceType
        requestBody.destination = destinationValue
      }

      // Müştəri məlumatlarını əlavə et
      if (isNewCustomer) {
        requestBody.customer_name = customerName
        requestBody.customer_email = customerEmail || undefined
        requestBody.customer_phone = customerPhone || undefined
        requestBody.customer_passport = customerPassport || undefined
        requestBody.customer_birth_date = customerBirthDate || undefined
        requestBody.customer_address = customerAddress || undefined
      } else {
        requestBody.customer_id = parseInt(selectedCustomerId)
        requestBody.customer_name = customerName || undefined
        requestBody.customer_email = customerEmail || undefined
        requestBody.customer_phone = customerPhone || undefined
        requestBody.customer_passport = customerPassport || undefined
        requestBody.customer_birth_date = customerBirthDate || undefined
        requestBody.customer_address = customerAddress || undefined
      }

      // Paket seçilibsə əlavə et
      if (selectedPackageId && selectedPackageId !== 'none') {
        requestBody.package_id = parseInt(selectedPackageId)
      }

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      if (response.ok) {
        alert('Rezervasiya uğurla yaradıldı!')
        console.log('Booking created, redirecting to /bookings')
        // Clear form
        setSelectedCustomerId('')
        setIsNewCustomer(true)
        setCustomerName('')
        setCustomerEmail('')
        setCustomerPhone('')
        setCustomerPassport('')
        setCustomerBirthDate('')
        setCustomerAddress('')
        setSelectedPackageId('none')
        setDestination('')
        setCostAmount('')
        setFlightOrigin('')
        setFlightAirline('')
        setFlightCabinClass('Ekonom')
        setFlightNumber('')
        setHotelName('')
        setHotelCity('')
        setHotelRoomType('single')
        setHotelMealPlan('bb')
        setHotelRoomCount(1)
        setTransferPickup('')
        setTransferDropoff('')
        setTransferVehicleType('sedan')
        setTransferDate('')
        setTransferTime('')
        setTourPackage(defaultTourPackage)
        setTourStartDate('')
        setTourNotes('')
        setPassengers([{ id: 1, name: '', passport_number: '', birth_date: '' }])
        setServiceSegments([createEmptySegment('flight')])
        setAmount('')
        setDepartureDate(undefined)
        setReturnDate(undefined)
        // Redirect
        await new Promise(resolve => setTimeout(resolve, 1000))
        router.push('/bookings')
      } else {
        const error = await response.json()
        console.error('Backend error:', error)
        alert('Xəta baş verdi: ' + (error.message || 'Bilinməyən xəta'))
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Serverlə əlaqə qurulmadı. Backend-in işlədiyindən əmin olun.')
    } finally {
      setIsLoading(false)
    }
  }

  const addPassenger = () => {
    setPassengers([...passengers, { id: Date.now(), name: '', passport_number: '', birth_date: '' }])
  }

  const removePassenger = (id: number) => {
    if (passengers.length > 1) {
      setPassengers(passengers.filter(p => p.id !== id))
    }
  }

  const addServiceSegment = (type: ServiceSegment['type'] = 'service') => {
    setServiceSegments((current) => [...current, createEmptySegment(type)])
  }

  const updateServiceSegment = (id: string, field: keyof ServiceSegment, value: string | number) => {
    setServiceSegments((current) =>
      current.map((segment) => (segment.id === id ? { ...segment, [field]: value } : segment))
    )
  }

  const removeServiceSegment = (id: string) => {
    setServiceSegments((current) => (current.length > 1 ? current.filter((segment) => segment.id !== id) : current))
  }

  const handleAgreementTemplateUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const text = await file.text()
    setAgreementTemplate(text)
    event.target.value = ''
  }

  const selectedCustomer = customers.find((customer) => customer.id.toString() === selectedCustomerId)
  const selectedPackage = packages.find((pkg) => pkg.id.toString() === selectedPackageId)
  const profitAmount = (Number(amount) || 0) - (Number(costAmount) || 0)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/bookings">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Yeni Rezervasiya</h1>
          <p className="text-muted-foreground">Yeni tur və ya səfər rezervasiyası yaradın</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Müştəri Məlumatları</CardTitle>
              <CardDescription>Müştəri məlumatlarını daxil edin və ya mövcud müştərini seçin</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="new-customer"
                  name="customer-type"
                  checked={isNewCustomer}
                  onChange={() => setIsNewCustomer(true)}
                  className="text-primary"
                />
                <Label htmlFor="new-customer">Yeni müştəri</Label>
                <input
                  type="radio"
                  id="existing-customer"
                  name="customer-type"
                  checked={!isNewCustomer}
                  onChange={() => setIsNewCustomer(false)}
                  className="text-primary"
                />
                <Label htmlFor="existing-customer">Mövcud müştəri</Label>
              </div>

              {isNewCustomer ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="customer-name">Ad Soyad *</Label>
                    <Input
                      id="customer-name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Müştərinin adını daxil edin"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-email">E-poçt</Label>
                    <Input
                      id="customer-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="E-poçt ünvanı"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-phone">Telefon</Label>
                    <Input
                      id="customer-phone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Telefon nömrəsi"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-passport">Pasport Nömrəsi</Label>
                    <Input
                      id="customer-passport"
                      value={customerPassport}
                      onChange={(e) => setCustomerPassport(e.target.value)}
                      placeholder="Pasport nömrəsi"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-birth-date">Doğum Tarixi</Label>
                    <Input
                      id="customer-birth-date"
                      type="date"
                      value={customerBirthDate}
                      onChange={(e) => setCustomerBirthDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="customer-address">Ünvan</Label>
                    <Textarea
                      id="customer-address"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Müştərinin ünvanı"
                      rows={2}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="existing-customer-select">Müştəri Seçin *</Label>
                  <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Müştəri seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id.toString()}>
                          {customer.name} {customer.email ? `(${customer.email})` : ''} {customer.phone ? ` - ${customer.phone}` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Xidmət Növü</CardTitle>
              <CardDescription>Hansı növ xidmət rezervasiya etmək istəyirsiniz?</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={serviceType} onValueChange={setServiceType}>
                <TabsList className="grid w-full grid-cols-4">
                  {serviceTypes.map((type) => (
                    <TabsTrigger key={type.value} value={type.value} className="gap-2">
                      <type.icon className="size-4" />
                      <span className="hidden sm:inline">{type.label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsContent value="flight" className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Çıxış Şəhəri</Label>
                      <Select value={flightOrigin} onValueChange={setFlightOrigin}>
                        <SelectTrigger>
                          <SelectValue placeholder="Şəhər seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Bakı (GYD)">Bakı (GYD)</SelectItem>
                          <SelectItem value="Gəncə (KVD)">Gəncə (KVD)</SelectItem>
                          <SelectItem value="Naxçıvan (NAJ)">Naxçıvan (NAJ)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Təyinat Şəhəri</Label>
                      <Select value={destination} onValueChange={setDestination}>
                        <SelectTrigger>
                          <SelectValue placeholder="Şəhər seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="İstanbul (IST)">İstanbul (IST)</SelectItem>
                          <SelectItem value="Antalya (AYT)">Antalya (AYT)</SelectItem>
                          <SelectItem value="Dubay (DXB)">Dubay (DXB)</SelectItem>
                          <SelectItem value="Tbilisi (TBS)">Tbilisi (TBS)</SelectItem>
                          <SelectItem value="Moskva (SVO)">Moskva (SVO)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Gediş Tarixi</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !departureDate && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 size-4" />
                            {departureDate ? format(departureDate, 'PPP', { locale: az }) : 'Tarix seçin'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={departureDate}
                            onSelect={setDepartureDate}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label>Dönüş Tarixi</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !returnDate && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 size-4" />
                            {returnDate ? format(returnDate, 'PPP', { locale: az }) : 'Tarix seçin'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={returnDate}
                            onSelect={setReturnDate}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Aviaşirkət</Label>
                      <Select value={flightAirline} onValueChange={setFlightAirline}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AZAL">AZAL</SelectItem>
                          <SelectItem value="Turkish Airlines">Turkish Airlines</SelectItem>
                          <SelectItem value="Pegasus">Pegasus</SelectItem>
                          <SelectItem value="Qatar Airways">Qatar Airways</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Sinif</Label>
                      <Select value={flightCabinClass} onValueChange={setFlightCabinClass}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Ekonom">Ekonom</SelectItem>
                          <SelectItem value="Biznes">Biznes</SelectItem>
                          <SelectItem value="Birinci Sinif">Birinci Sinif</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Reys Nömrəsi</Label>
                      <Input value={flightNumber} onChange={(e) => setFlightNumber(e.target.value)} placeholder="TK1234" />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="hotel" className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Otel Adı</Label>
                      <Input
                        value={hotelName}
                        onChange={(e) => setHotelName(e.target.value)}
                        placeholder="Otel adını daxil edin"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Şəhər</Label>
                      <Input
                        value={hotelCity}
                        onChange={(e) => setHotelCity(e.target.value)}
                        placeholder="Şəhər adını daxil edin"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Giriş Tarixi</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !departureDate && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 size-4" />
                            {departureDate ? format(departureDate, 'PPP', { locale: az }) : 'Tarix seçin'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={departureDate}
                            onSelect={setDepartureDate}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label>Çıxış Tarixi</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !returnDate && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 size-4" />
                            {returnDate ? format(returnDate, 'PPP', { locale: az }) : 'Tarix seçin'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={returnDate}
                            onSelect={setReturnDate}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Otaq Tipi</Label>
                      <Select value={hotelRoomType} onValueChange={setHotelRoomType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single">Tək nəfərlik</SelectItem>
                          <SelectItem value="double">İki nəfərlik</SelectItem>
                          <SelectItem value="suite">Suite</SelectItem>
                          <SelectItem value="family">Ailə otağı</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Qidalanma</Label>
                      <Select value={hotelMealPlan} onValueChange={setHotelMealPlan}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bb">Səhər yeməyi (BB)</SelectItem>
                          <SelectItem value="hb">Yarım Pension (HB)</SelectItem>
                          <SelectItem value="fb">Tam Pension (FB)</SelectItem>
                          <SelectItem value="ai">Hərşey Daxil (AI)</SelectItem>
                          <SelectItem value="uai">Ultra Hərşey Daxil</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Otaq Sayı</Label>
                      <Input
                        type="number"
                        min="1"
                        value={hotelRoomCount}
                        onChange={(e) => setHotelRoomCount(Number(e.target.value) || 1)}
                      />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="transfer" className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Götürülmə Yeri</Label>
                      <Input
                        value={transferPickup}
                        onChange={(e) => setTransferPickup(e.target.value)}
                        placeholder="Ünvan və ya hava limanı"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Çatdırılma Yeri</Label>
                      <Input
                        value={transferDropoff}
                        onChange={(e) => setTransferDropoff(e.target.value)}
                        placeholder="Ünvan və ya otel"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Nəqliyyat Tipi</Label>
                      <Select value={transferVehicleType} onValueChange={setTransferVehicleType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sedan">Sedan</SelectItem>
                          <SelectItem value="minivan">Minivan</SelectItem>
                          <SelectItem value="vip">VIP</SelectItem>
                          <SelectItem value="bus">Avtobus</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tarix</Label>
                      <Input
                        type="date"
                        value={transferDate}
                        onChange={(e) => setTransferDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Saat</Label>
                      <Input
                        type="time"
                        value={transferTime}
                        onChange={(e) => setTransferTime(e.target.value)}
                      />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="tour" className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Tur Paketi</Label>
                      <Select value={tourPackage} onValueChange={setTourPackage}>
                        <SelectTrigger>
                          <SelectValue placeholder="Tur seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="İstanbul - 7 gecə">İstanbul - 7 gecə</SelectItem>
                          <SelectItem value="Antalya - 7 gecə">Antalya - 7 gecə</SelectItem>
                          <SelectItem value="Dubay - 5 gecə">Dubay - 5 gecə</SelectItem>
                          <SelectItem value="Maldiv - 7 gecə">Maldiv - 7 gecə</SelectItem>
                          <SelectItem value="Paris - 5 gecə">Paris - 5 gecə</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Başlama Tarixi</Label>
                      <Input
                        type="date"
                        value={tourStartDate}
                        onChange={(e) => setTourStartDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Əlavə Qeydlər</Label>
                    <Textarea
                      value={tourNotes}
                      onChange={(e) => setTourNotes(e.target.value)}
                      placeholder="Xüsusi tələblər və ya qeydlər..."
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Paket Seçimi (İxtiyari)</CardTitle>
              <CardDescription>Mövcud paketlərdən birini seçərək avtomatik doldurma edə bilərsiniz</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="package-select">Paket Seçin</Label>
                <Select value={selectedPackageId} onValueChange={setSelectedPackageId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Paket seçin (ixtiyari)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Paket seçməyin</SelectItem>
                    {packages.map((pkg) => (
                      <SelectItem key={pkg.id} value={pkg.id.toString()}>
                        {pkg.name} - ₼{pkg.total_price}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedPackageId && selectedPackageId !== 'none' && (
                  <p className="text-sm text-muted-foreground">
                    Paket seçildi: {packages.find(p => p.id.toString() === selectedPackageId)?.name}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Xidmət Seqmentləri</CardTitle>
                <CardDescription>Hazır paketi rezervasiya üçün dəyişin və birdən çox uçuş, otel, sığorta və rouminq əlavə edin</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                {segmentTypes.slice(0, 6).map((segmentType) => (
                  <Button key={segmentType.value} variant="outline" size="sm" onClick={() => addServiceSegment(segmentType.value)}>
                    <segmentType.icon className="mr-2 size-4" />
                    {segmentType.label}
                  </Button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {serviceSegments.map((segment, index) => (
                <div key={segment.id} className="space-y-4 rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">#{index + 1}</Badge>
                      <Select value={segment.type} onValueChange={(value) => updateServiceSegment(segment.id, 'type', value)}>
                        <SelectTrigger className="w-44">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {segmentTypes.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {serviceSegments.length > 1 && (
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => removeServiceSegment(segment.id)}>
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Başlıq</Label>
                      <Input value={segment.title} onChange={(e) => updateServiceSegment(segment.id, 'title', e.target.value)} placeholder="Məs: GYD-IST / Hilton / Sığorta" />
                    </div>
                    <div className="space-y-2">
                      <Label>Təchizatçı</Label>
                      <Input value={segment.supplier} onChange={(e) => updateServiceSegment(segment.id, 'supplier', e.target.value)} placeholder="Supplier adı" />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Mənşə</Label>
                      <Input value={segment.origin} onChange={(e) => updateServiceSegment(segment.id, 'origin', e.target.value)} placeholder="Bakı / Airport / Shop" />
                    </div>
                    <div className="space-y-2">
                      <Label>Təyinat</Label>
                      <Input value={segment.destination} onChange={(e) => updateServiceSegment(segment.id, 'destination', e.target.value)} placeholder="İstanbul / Otel / Ölkə" />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-4">
                    <div className="space-y-2">
                      <Label>Başlama</Label>
                      <Input type="date" value={segment.start_date} onChange={(e) => updateServiceSegment(segment.id, 'start_date', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Bitmə</Label>
                      <Input type="date" value={segment.end_date} onChange={(e) => updateServiceSegment(segment.id, 'end_date', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Say</Label>
                      <Input type="number" min="1" value={segment.quantity} onChange={(e) => updateServiceSegment(segment.id, 'quantity', Number(e.target.value) || 1)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Qiymət</Label>
                      <Input type="number" min="0" step="0.01" value={segment.price} onChange={(e) => updateServiceSegment(segment.id, 'price', Number(e.target.value) || 0)} />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Maya dəyəri</Label>
                      <Input type="number" min="0" step="0.01" value={segment.cost} onChange={(e) => updateServiceSegment(segment.id, 'cost', Number(e.target.value) || 0)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Açıqlama</Label>
                      <Textarea value={segment.description} onChange={(e) => updateServiceSegment(segment.id, 'description', e.target.value)} rows={2} placeholder="Seqment qeydləri" />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Sərnişinlər</CardTitle>
                <CardDescription>Səyahət edəcək şəxslərin məlumatları</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={addPassenger}>
                <Plus className="mr-2 size-4" />
                Sərnişin Əlavə Et
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {passengers.map((passenger, index) => (
                <div key={passenger.id} className="space-y-4">
                  {index > 0 && <Separator />}
                  <div className="flex items-center justify-between">
                    <Label className="text-base">Sərnişin {index + 1}</Label>
                    {passengers.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => removePassenger(passenger.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Ad Soyad</Label>
                      <Input
                        value={passenger.name}
                        onChange={(e) => {
                          const updatedPassengers = passengers.map(p =>
                            p.id === passenger.id ? { ...p, name: e.target.value } : p
                          )
                          setPassengers(updatedPassengers)
                        }}
                        placeholder="Ad Soyad"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Pasport Nömrəsi</Label>
                      <Input
                        value={passenger.passport_number}
                        onChange={(e) => {
                          const updatedPassengers = passengers.map(p =>
                            p.id === passenger.id ? { ...p, passport_number: e.target.value } : p
                          )
                          setPassengers(updatedPassengers)
                        }}
                        placeholder="AA1234567"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Doğum Tarixi</Label>
                      <Input
                        type="date"
                        value={passenger.birth_date}
                        onChange={(e) => {
                          const updatedPassengers = passengers.map(p =>
                            p.id === passenger.id ? { ...p, birth_date: e.target.value } : p
                          )
                          setPassengers(updatedPassengers)
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Müştəri</CardTitle>
              <CardDescription>Rezervasiya sahibi</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Ad Soyad</Label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  disabled={!isNewCustomer}
                  placeholder="Müştərinin adı"
                />
              </div>
              <div className="space-y-2">
                <Label>E-poçt</Label>
                <Input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="email@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Telefon</Label>
                <Input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+994 50 123 45 67"
                />
              </div>
              {!isNewCustomer && selectedCustomer && (
                <>
                  <Separator />
                  <div className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">{selectedCustomer.name}</p>
                    <p>{selectedCustomer.email || 'E-poçt yoxdur'}</p>
                    <p>{selectedCustomer.phone || 'Telefon yoxdur'}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Qiymət</CardTitle>
              <CardDescription>Xidmət dəyəri</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Maya Dəyəri</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={costAmount}
                  onChange={(e) => setCostAmount(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Satış Qiyməti</Label>
                <Input 
                  type="number" 
                  placeholder="0.00" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Mənfəət</span>
                <span className="font-semibold">{profitAmount.toLocaleString('az-AZ')} AZN</span>
              </div>
              {selectedPackage && (
                <div className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">{selectedPackage.name}</p>
                  <p>Maya: {selectedPackage.total_cost.toLocaleString('az-AZ')} AZN</p>
                  <p>Satış: {selectedPackage.total_price.toLocaleString('az-AZ')} AZN</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Avtomatik Müqavilə</CardTitle>
              <CardDescription>
                {'`{{customer_name}}`, `{{customer_phone}}`, `{{destination}}`, `{{booking_date}}`, `{{amount}}`, `{{passengers}}` placeholder-ları ilə şablon yükləyin və ya yazın'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Şablon faylı</Label>
                <Input type="file" accept=".txt,.md,.html" onChange={(event) => void handleAgreementTemplateUpload(event)} />
              </div>
              <div className="space-y-2">
                <Label>Şablon mətni</Label>
                <Textarea value={agreementTemplate} onChange={(e) => setAgreementTemplate(e.target.value)} rows={10} />
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2">
            <Button 
              size="lg" 
              onClick={handleCreateBooking}
              disabled={isLoading}
            >
              {isLoading ? 'Yaradılır...' : 'Rezervasiya Yarat'}
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/bookings">Ləğv Et</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
