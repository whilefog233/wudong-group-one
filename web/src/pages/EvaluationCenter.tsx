import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import request from '../utils/request';

interface Evaluation {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  rating: number;
  content: string;
  images: string[];
  follow_up_review: string;
  merchant_reply: string;
  created_at: string;
}

export default function EvaluationCenter() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const userId = 1;

  const fetchEvaluations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await request.get('/api/evaluation/my', { params: { userId, page: 1, pageSize: 50 } });
      setEvaluations(res.data.list || []);
    } catch (e) {
      console.error('加载评价失败', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvaluations(); }, [fetchEvaluations]);

  const renderStars = (rating: number) => {
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  return (
    <div className="page-evaluations">
      <h1 className="page-title">💬 我的评价</h1>

      {loading ? (
        <div className="loading-container"><div className="spinner" /><p>加载中...</p></div>
      ) : evaluations.length === 0 ? (
        <div className="empty-container">
          <p className="empty-icon">💬</p>
          <p>还没有评价</p>
          <Link to="/orders" className="btn-primary">查看订单</Link>
        </div>
      ) : (
        <div className="eval-list">
          {evaluations.map(e => (
            <div key={e.id} className="eval-card">
              <div className="eval-header">
                <Link to={`/detail/${e.product_id}`} className="eval-product">
                  <img src={e.product_image || 'https://picsum.photos/seed/placeholder/60/60'} alt="" />
                  <span>{e.product_name}</span>
                </Link>
                <span className="eval-rating">{renderStars(e.rating)}</span>
                <span className="eval-date">{new Date(e.created_at).toLocaleDateString('zh-CN')}</span>
              </div>
              <div className="eval-body">
                <p>{e.content || '（无文字评价）'}</p>
                {e.images && e.images.length > 0 && (
                  <div className="eval-images">
                    {e.images.map((img: string, idx: number) => (
                      <img key={idx} src={img} alt="" />
                    ))}
                  </div>
                )}
              </div>
              {e.merchant_reply && (
                <div className="eval-reply">
                  <span className="reply-label">商家回复：</span>
                  <p>{e.merchant_reply}</p>
                </div>
              )}
              {e.follow_up_review && (
                <div className="eval-followup">
                  <span className="followup-label">我的追评：</span>
                  <p>{e.follow_up_review}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
