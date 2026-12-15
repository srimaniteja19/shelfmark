import { notFound } from 'next/navigation';
import { getRoadmap } from '@/lib/content';
import LibraryTabs from '@/components/LibraryTabs';
import ResourcesView from '@/components/ResourcesView';

export const metadata = { title: 'Resources' };
export const revalidate = 3600;

export default async function Resources() {
  const road = await getRoadmap('sd162');
  if (!road) notFound();
  return (
    <div className="view library resources">
      <LibraryTabs current="resources" />
      <ResourcesView road={JSON.parse(JSON.stringify(road))} />
    </div>
  );
}
