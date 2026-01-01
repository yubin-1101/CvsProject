import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/common/authStore';
import { useCartStore } from '../../stores/cartStore';
import Cart from './Cart';

const CustomerHeader: React.FC = () => {
  const navigate = useNavigate();
  const { profile, signOut } = useAuthStore();
  const { getItemCount } = useCartStore();
  const [isCartOpen, setIsCartOpen] = useState(false);

  const getDisplayName = () => {
    if (profile) {
      return `${profile.first_name} ${profile.last_name}`.trim() || '고객';
    }
    return '고객';
  };

  const itemCount = getItemCount();

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            {/* 로고 영역 */}
            <div
              className="flex items-center gap-2 cursor-pointer group"
              onClick={() => navigate('/customer/home')}
              style={{ userSelect: 'none' }}
            >
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30 group-hover:shadow-primary-500/40 transition-all duration-200">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
                편의점 솔루션
              </span>
            </div>

            {/* 우측 액션 영역 */}
            <div className="flex items-center gap-2">
              {/* 장바구니 버튼 */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-red-500 to-rose-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow-lg shadow-red-500/30 animate-scale-in">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </button>

              {/* 프로필 영역 */}
              <div className="flex items-center gap-3 pl-2 border-l border-gray-200">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary-700">
                      {getDisplayName().charAt(0)}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-700 hidden sm:block">
                    {getDisplayName()}님
                  </span>
                </div>
                <button
                  onClick={async () => {
                    try {
                      await signOut();
                      window.location.reload();
                    } catch (error) {
                      console.warn('로그아웃 중 오류, 페이지 새로고침:', error);
                      window.location.reload();
                    }
                  }}
                  className="text-sm font-medium text-gray-400 hover:text-gray-600 px-3 py-1.5 hover:bg-gray-100 rounded-lg transition-all duration-200"
                >
                  로그아웃
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 장바구니 사이드 패널 */}
      <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};

export default CustomerHeader; 