import { Link } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { wishlistService } from '../../services/shopService';
import ProductCard from '../../components/ProductCard';
import { EmptyState, ErrorState, Loader, PageHeader } from '../../components/ui';

export default function Wishlist() {
  useDocumentTitle('Wishlist');
  const { wishIds } = useShop();
  const { data, error, loading, reload } = useFetch(() => wishlistService.list().then((d) => d.products));
  const products = data?.filter((p) => wishIds.includes(p._id)) || [];

  return (
    <>
      <PageHeader title="Wishlist" subtitle="Products you've saved for later." />
      {error ? <ErrorState message={error} onRetry={reload} />
        : loading ? <Loader />
        : products.length === 0 ? <EmptyState icon="heart" title="Your wishlist is empty" text="Tap the heart on any product to save it here." action={<Link to="/products" className="btn-primary">Browse products</Link>} />
        : <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
    </>
  );
}
