import Navbar from "../components/Navbar/Navbar";
import Hero from "../components/Hero/Hero";
import FeatureSection from "../components/FeatureSection/FeatureSection";
import WhyChooseUs from "../components/WhyChooseUs/WhyChooseUs";
import HowItWorks from "../components/HowItWorks/HowItWorks";


function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <FeatureSection />
      <WhyChooseUs />
      <HowItWorks />
    </>
  );
}

export default Home;