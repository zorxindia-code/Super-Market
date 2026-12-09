import PageBanner from '../../components/PageBanner.jsx'

/** Dark green "Our Products" banner with a breadcrumb. */
export default function ProductsBanner({ category }) {
  return <PageBanner title="Our" accent="Products" crumb={category === 'All' ? 'All Products' : category} />
}
