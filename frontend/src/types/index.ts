export type ProductType = 'remera' | 'buzo' | 'campera' | 'pantalon' | 'gorra' | 'impresion' | 'poster' | 'llavero' | 'otro'

export interface Color {
  id: string
  name: string
  hex?: string
}

export interface Size {
  id: string
  name: string
}

export interface Product {
  id: string
  name: string
  type: ProductType
  description?: string
  costPrice: number
  sellPrice: number
  colors: Color[]
  sizes: Size[]
  createdAt: unknown
  updatedAt: unknown
}

export interface StockItem {
  id: string
  productId: string
  colorId: string
  sizeId: string
  quantity: number
  updatedAt: unknown
}

export type SupplyType = 'tela' | 'hilo' | 'boton' | 'cierre' | 'tinta' | 'otro'

export interface Supply {
  id: string
  name: string
  type: SupplyType
  unit: string
  currentStock: number
  createdAt: unknown
  updatedAt: unknown
}

export type MovementType = 'entrada' | 'salida'
export type MovementReason = 'compra' | 'produccion' | 'venta' | 'envio_produccion' | 'perdida' | 'ajuste'

export interface Movement {
  id: string
  type: MovementType
  itemType: 'product' | 'supply'
  itemId: string
  productColorId?: string
  productSizeId?: string
  quantity: number
  reason: MovementReason
  notes?: string
  userId: string
  userName: string
  createdAt: unknown
}

export interface User {
  uid: string
  email: string
  displayName?: string
  role: 'admin' | 'user'
}

export function getDate(timestamp: unknown): Date {
  if (!timestamp) return new Date()
  const ts = timestamp as { toDate?: () => Date }
  if (typeof ts.toDate === 'function') {
    return ts.toDate()
  }
  if (timestamp instanceof Date) {
    return timestamp
  }
  return new Date()
}