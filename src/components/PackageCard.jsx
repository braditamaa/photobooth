import React from 'react';

/**
 * Package card for the Payment Gate
 * Shows package name, icon, description, price, and selection state
 */
function PackageCard({ pkg, selected, onSelect }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  // Default icons based on package type
  const getIcon = () => {
    if (pkg.icon) return pkg.icon;
    if (pkg.is_digital_only) return '💾';
    if (pkg.print_count >= 2) return '📄';
    return '🖨️';
  };

  const getDescription = () => {
    if (pkg.description) return pkg.description;
    if (pkg.is_digital_only) return 'Simpan foto digital tanpa cetak';
    return `${pkg.print_count}x cetak foto berkualitas tinggi`;
  };

  return (
    <div
      id={`package-card-${pkg.id}`}
      className={`package-card ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(pkg)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(pkg)}
    >
      <span className="package-icon">{getIcon()}</span>
      <div className="package-name">{pkg.name}</div>
      <div className="package-desc">{getDescription()}</div>
      <div className="package-price">{formatPrice(pkg.price || 0)}</div>
    </div>
  );
}

export default PackageCard;
