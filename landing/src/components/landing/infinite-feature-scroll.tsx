import React from 'react';
import InfiniteScroll from '../InfiniteScroll';

const features = [
  {
    id: "1",
    title: "Document Review",
    subtitle: "AI-powered legal analysis"
  },
  {
    id: "2",
    title: "Contract Drafting",
    subtitle: "Automated clause generation"
  },
  {
    id: "3",
    title: "Legal Research",
    subtitle: "Case law & precedents"
  },
  {
    id: "4",
    title: "Compliance Check",
    subtitle: "Regulatory adherence"
  }
];

const InfiniteFeatureScroll: React.FC = () => {
  const scrollItems = features.map((feature) => ({
    content: (
      <div className="p-8 bg-white/5 rounded-2xl backdrop-blur-md border-2 border-white/30 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-3">
          {feature.title}
        </h3>
        <p className="text-white/90 text-lg">
          {feature.subtitle}
        </p>
      </div>
    )
  }));

  return (
    <section className="py-12 md:py-16 lg:py-20 w-full px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-3xl sm:text-4xl font-medium text-white mb-4">
            AI-powered legal technology for modern law firms
          </h2>
          <p className="text-lg text-white/90 mb-8">
            Streamline your legal workflow with intelligent automation and comprehensive legal intelligence.
          </p>
        </div>

        {/* Perspective wrapper for 3D effect */}
        <div className="flex justify-center" style={{ perspective: '1000px' }}>
          <InfiniteScroll
            items={scrollItems}
            width="700px"
            maxHeight="600px"
            itemMinHeight={150}
            isTilted={true}
            tiltDirection="left"
            autoplay={true}
            autoplaySpeed={0.5}
            autoplayDirection="down"
            pauseOnHover={true}
          />
        </div>
      </div>
    </section>
  );
};

export default InfiniteFeatureScroll;
