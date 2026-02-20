import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase/client';
import { useAuthStore } from '../stores/common/authStore';

export interface InventorySummary {
  total_products: number;
  out_of_stock_count: number;
  low_stock_count: number;
  overstock_count: number;
  dead_stock_count: number;
  slow_moving_count: number;
  normal_stock_count: number;
  total_stock_value: number;
  avg_turnover_ratio: number;
  products_need_attention: number;
}

export interface ProblematicProduct {
  store_product_id: string;
  product_name: string;
  category_name: string;
  current_stock: number;
  stock_status: string;
  days_of_stock: number;
  last_sale_date: string | null;
  sales_last_30_days: number;
  stock_value: number;
  turnover_ratio_monthly: number;
  recommendation: string;
}

export interface InventoryPerformance {
  rank_position: number;
  product_name: string;
  category_name: string;
  turnover_ratio_monthly: number;
  sales_last_30_days: number;
  revenue_last_30_days: number;
  current_stock: number;
  stock_status: string;
  performance_grade: string;
}

export function useInventoryAnalytics() {
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [problematicProducts, setProblematicProducts] = useState<ProblematicProduct[]>([]);
  const [performanceRanking, setPerformanceRanking] = useState<InventoryPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useAuthStore();

  const fetchInventorySummary = async (storeId: string) => {
    try {
      const { data, error } = await supabase
        .from('store_products')
        .select('id, stock_quantity, safety_stock, max_stock, price, is_available')
        .eq('store_id', storeId);

      if (error) throw error;

      const products = data || [];
      const total = products.length;
      const outOfStock = products.filter((p) => p.stock_quantity === 0).length;
      const lowStock = products.filter(
        (p) => p.stock_quantity > 0 && p.stock_quantity <= (p.safety_stock ?? 0)
      ).length;
      const overstock = products.filter(
        (p) => p.max_stock != null && p.stock_quantity > p.max_stock
      ).length;
      const totalValue = products.reduce(
        (sum, p) => sum + p.stock_quantity * (p.price ?? 0),
        0
      );

      setSummary({
        total_products: total,
        out_of_stock_count: outOfStock,
        low_stock_count: lowStock,
        overstock_count: overstock,
        dead_stock_count: 0,
        slow_moving_count: 0,
        normal_stock_count: total - outOfStock - lowStock - overstock,
        total_stock_value: totalValue,
        avg_turnover_ratio: 0,
        products_need_attention: outOfStock + lowStock,
      });
    } catch (err) {
      console.error('재고 요약 조회 오류:', err);
      console.error('상세 오류:', JSON.stringify(err, null, 2));
      throw err;
    }
  };

  const fetchProblematicProducts = async (storeId: string, status: string = 'all') => {
    try {
      const { data, error } = await supabase
        .from('store_products')
        .select(`
          id,
          stock_quantity,
          safety_stock,
          max_stock,
          price,
          products!inner(id, name)
        `)
        .eq('store_id', storeId);

      if (error) throw error;

      const filtered = (data || []).filter((p) => {
        if (status === 'out_of_stock') return p.stock_quantity === 0;
        if (status === 'low_stock') return p.stock_quantity > 0 && p.stock_quantity <= (p.safety_stock ?? 0);
        if (status === 'overstock') return p.max_stock != null && p.stock_quantity > p.max_stock;
        return p.stock_quantity === 0 || p.stock_quantity <= (p.safety_stock ?? 0);
      });

      setProblematicProducts(
        filtered.map((p) => ({
          store_product_id: p.id,
          product_name: (p.products as any)?.name ?? '',
          category_name: '',
          current_stock: p.stock_quantity,
          stock_status:
            p.stock_quantity === 0
              ? 'out_of_stock'
              : p.stock_quantity <= (p.safety_stock ?? 0)
              ? 'low_stock'
              : 'normal',
          days_of_stock: 0,
          last_sale_date: null,
          sales_last_30_days: 0,
          stock_value: p.stock_quantity * (p.price ?? 0),
          turnover_ratio_monthly: 0,
          recommendation: '',
        }))
      );
    } catch (err) {
      console.error('문제 재고 조회 오류:', err);
      console.error('상세 오류:', JSON.stringify(err, null, 2));
      throw err;
    }
  };

  const fetchPerformanceRanking = async (storeId: string, limit: number = 20) => {
    try {
      const { data, error } = await supabase
        .from('store_products')
        .select(`
          id,
          stock_quantity,
          price,
          products!inner(id, name)
        `)
        .eq('store_id', storeId)
        .order('stock_quantity', { ascending: false })
        .limit(limit);

      if (error) throw error;

      setPerformanceRanking(
        (data || []).map((p, idx) => ({
          rank_position: idx + 1,
          product_name: (p.products as any)?.name ?? '',
          category_name: '',
          turnover_ratio_monthly: 0,
          sales_last_30_days: 0,
          revenue_last_30_days: 0,
          current_stock: p.stock_quantity,
          stock_status: p.stock_quantity === 0 ? 'out_of_stock' : 'normal',
          performance_grade: 'N/A',
        }))
      );
    } catch (err) {
      console.error('재고 성과 순위 조회 오류:', err);
      console.error('상세 오류:', JSON.stringify(err, null, 2));
      throw err;
    }
  };

  const fetchAllData = async () => {
    if (!user) {
      setError('로그인이 필요합니다.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // 점주인 경우 자신의 지점 조회
      if (user.role === 'store_owner') {
        const { data: storeData, error: storeError } = await supabase
          .from('stores')
          .select('id')
          .eq('owner_id', user.id)
          .single();

        if (storeError || !storeData) {
          throw new Error('지점 정보를 찾을 수 없습니다.');
        }

        await Promise.all([
          fetchInventorySummary(storeData.id),
          fetchProblematicProducts(storeData.id),
          fetchPerformanceRanking(storeData.id)
        ]);
      } else {
        throw new Error('점주만 재고 분석을 조회할 수 있습니다.');
      }
    } catch (err) {
      console.error('재고 분석 데이터 조회 오류:', err);
      console.error('상세 오류:', JSON.stringify(err, null, 2));
      setError(err instanceof Error ? err.message : '데이터를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    fetchAllData();
  };

  useEffect(() => {
    fetchAllData();
  }, [user]);

  return {
    summary,
    problematicProducts,
    performanceRanking,
    loading,
    error,
    refetch,
    fetchProblematicProducts: async (status: string = 'all') => {
      if (!user || user.role !== 'store_owner') return;
      
      const { data: storeData } = await supabase
        .from('stores')
        .select('id')
        .eq('owner_id', user.id)
        .single();

      if (storeData) {
        await fetchProblematicProducts(storeData.id, status);
      }
    }
  };
}
