import React, { useState, useEffect } from 'react';
import { Search, Calendar, CreditCard, Filter, RefreshCw, ChevronLeft, ChevronRight, DollarSign } from 'lucide-react';
import Button from '@/components/UI/Button';
import { Card } from '@/components/UI/Card';
import PageHeader from '@/components/UI/PageHeader';
import { Payment } from '@/types';
import { useApp } from '@/contexts/AppContext';

function PaymentsPage() {
  const { state, fetchPayments } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const { payments, paymentsLoading, paymentsError } = state;

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = searchQuery === '' || 
      payment.user?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.user?.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.id.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesFilter = filterType === 'all' || payment.status === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // const getMethodIcon = (method: string) => {
  //   return <CreditCard className="w-4 h-4" />;
  // };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes pulse {
            0%, 100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.05);
            }
          }
          
          .animate-fade-in-up {
            animation: fadeInUp 0.6s ease-out both;
          }
          
          .animate-pulse-slow {
            animation: pulse 2s ease-in-out infinite;
          }
        `
      }} />
      
      <div className="space-y-8 p-6">
        {/* Page Header */}
        <PageHeader
          title="إدارة المدفوعات"
          subtitle="إدارة وتتبع جميع معاملات الدفع"
          right={(
            null
          )}
        >
          <div className="flex items-center gap-4 mt-4 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <DollarSign className="w-4 h-4" />
              <span>{payments.length} معاملة</span>
            </div>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <CreditCard className="w-4 h-4" />
              <span>إجمالي المدفوعات</span>
            </div>
          </div>
        </PageHeader>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by student name, email, or transaction ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-blue-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
          />
        </div>
        
        {/* <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-3 border border-blue-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
        >
          <option value="all">All Status</option>
          <option value="COMPLETED">Completed</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="CANCELLED">Cancelled</option>
        </select> */}
      </div>

      <div className="grid gap-6">
        {paymentsLoading ? (
          <Card className="p-8">
            <div className="flex justify-center">
              <div className="w-8 h-8 border-4 border-blue-300 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
            <p className="text-center text-gray-500 mt-4">Loading payments...</p>
          </Card>
        ) : paymentsError ? (
          <Card className="p-8">
            <div className="text-center">
              <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">{paymentsError}</p>
            </div>
          </Card>
        ) : filteredPayments.length === 0 ? (
          <Card className="p-8">
            <div className="text-center">
              <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No payments found</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((payment) => (
              <Card key={payment.id} className="hover:shadow-lg transition-shadow duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      {getMethodIcon(payment.paymentMethod)}
                    </div> */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-gray-800 truncate">
                          {payment.user?.name || 'Unknown Student'}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(payment.status)}`}>
                          {payment.status}
                        </span>
                      </div>
                      {/* <div className="text-sm text-gray-500 mt-1">
                        {payment.student?.email || 'N/A'} • {payment.transactionId}
                      </div> */}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-800">
                      ${payment.paidPrice}
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(payment.createdAt)}
                    </div>
                  </div>
                </div>
                
                {payment.course && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <span>Course:</span>
                      <span className="font-medium">{payment.course.title_en || payment.course.title_ar}</span>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
      </div>
    </>
  );
}

export { PaymentsPage };
export default PaymentsPage;
