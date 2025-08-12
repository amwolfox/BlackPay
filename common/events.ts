export type UUID = string;
export interface TransferRequested { txId: UUID; fromService: string; toService: string; amount: number; timestamp: string }
export interface DebitCommand { txId: UUID; amount: number; fromService: string }
export interface CreditCommand { txId: UUID; amount: number; toService: string }
export interface DebitCompleted { txId: UUID; service: string; amount: number; toService?: string }
export interface DebitFailed { txId: UUID; service: string; reason: string }
export interface CreditCompleted { txId: UUID; service: string; amount: number }
export interface CreditFailed { txId: UUID; service: string; reason: string }
export interface TransactionNotification { txId: UUID; status: 'SUCCESS'|'FAILED'|'COMPENSATED'; details?: any }
