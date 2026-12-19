import { useEffect } from 'react';
import Layout from '../components/Layout';
import HeatmapView from '../components/HeatmapView';

export default function HeatmapPage() {
  useEffect(() => {
    document.title = 'ProteQ — Live Crime Heatmap';
  }, []);

  return (
    <Layout>
      <div className="heatmap-area" style={{ height: '80vh', minHeight: 480 }}>
        <HeatmapView height="100%" />
      </div>
    </Layout>
  );
}
