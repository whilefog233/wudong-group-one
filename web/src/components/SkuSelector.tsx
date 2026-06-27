interface Sku {
  id: number;
  sku_name: string;
  price: number;
  stock: number;
  spec_info: any;
}

interface SkuSelectorProps {
  skus: Sku[];
  selectedId: number | null;
  onSelect: (sku: Sku) => void;
}

export default function SkuSelector({ skus, selectedId, onSelect }: SkuSelectorProps) {
  if (!skus || skus.length === 0) {
    return <p className="no-sku">暂无规格可选</p>;
  }

  return (
    <div className="sku-selector">
      <h4>选择规格</h4>
      <div className="sku-list">
        {skus.map((sku) => (
          <button
            key={sku.id}
            className={`sku-btn ${selectedId === sku.id ? 'selected' : ''} ${sku.stock === 0 ? 'disabled' : ''}`}
            disabled={sku.stock === 0}
            onClick={() => onSelect(sku)}
          >
            <span className="sku-name">{sku.sku_name}</span>
            <span className="sku-price">¥{sku.price}</span>
            <span className="sku-stock">
              {sku.stock === 0 ? '售罄' : `库存 ${sku.stock}`}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
