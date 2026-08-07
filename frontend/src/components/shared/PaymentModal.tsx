// import { Dialog } from '@headlessui/react'; // Removed unused import
import { X, CreditCard, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/Button';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    amount: number;
}

export function PaymentModal({ isOpen, onClose, onConfirm, amount }: PaymentModalProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    if (!isOpen) return null;

    const handlePay = () => {
        setIsProcessing(true);
        setTimeout(() => {
            setIsProcessing(false);
            setIsSuccess(true);
            setTimeout(() => {
                onConfirm();
            }, 1500);
        }, 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/80 backdrop-blur-sm">
            <div className="w-full max-w-md bg-dark-lighter rounded-2xl border border-white/10 shadow-2xl p-6 relative animate-in zoom-in-95 duration-200">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                    <X className="h-5 w-5" />
                </button>

                {!isSuccess ? (
                    <>
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <CreditCard className="text-primary" />
                            Checkout
                        </h2>

                        <div className="space-y-4 mb-6">
                            <div className="flex justify-between text-gray-400">
                                <span>Total Amount</span>
                                <span className="text-white font-bold text-lg">₹{amount}</span>
                            </div>

                            <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-3">
                                <div className="space-y-1">
                                    <label className="text-xs uppercase text-gray-500 font-bold">Card Number</label>
                                    <div className="text-white font-mono">**** **** **** 4242</div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs uppercase text-gray-500 font-bold">Expiry</label>
                                        <div className="text-white font-mono">12/25</div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs uppercase text-gray-500 font-bold">CVC</label>
                                        <div className="text-white font-mono">***</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Button
                            className="w-full"
                            size="lg"
                            onClick={handlePay}
                            isLoading={isProcessing}
                        >
                            Pay ₹{amount}
                        </Button>
                    </>
                ) : (
                    <div className="text-center py-8">
                        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4 animate-in zoom-in spin-in-90 duration-300" />
                        <h3 className="text-2xl font-bold text-white mb-2">Booking Confirmed!</h3>
                        <p className="text-gray-400">See you on the field.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
