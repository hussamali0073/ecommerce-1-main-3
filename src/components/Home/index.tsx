import Features from "./Features";
import MenuProducts from "./MenuProducts";
import SiteDescription from "./SiteDescription";
import Banner from "./Banner";
import NewArrival from "./NewArrivals";
const Home = () => {
  return (
    <main className="bg-[#fffefc]">
      <div className="space-y-20 pt-28 lg:pt-40">
        <div className="flex flex-col gap-4">
          <Banner />
          <SiteDescription />
          <NewArrival isLimited={true} bestSeller={true} limit={4} />
        </div>
        <Features />
        <MenuProducts />
        <NewArrival isLimited={false} bestSeller={false} />
      </div>
    </main>
  );
};

export default Home;
