import { useEffect, useState } from 'react';
import { Leaf, Plus, Filter, Search } from 'lucide-react';
import { supabase } from './lib/supabase';
import { LocationCard } from './components/LocationCard';
import { AddLocationModal, LocationFormData } from './components/AddLocationModal';
import type { WasteLocation } from './types/database';

function App() {
  const [locations, setLocations] = useState<WasteLocation[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<WasteLocation[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLocations();
    subscribeToChanges();
  }, []);

  useEffect(() => {
    filterLocations();
  }, [locations, selectedType, searchQuery]);

  async function fetchLocations() {
    try {
      const { data, error } = await supabase
        .from('waste_locations')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLocations(data || []);
    } catch (error) {
      console.error('Error fetching locations:', error);
    } finally {
      setIsLoading(false);
    }
  }

  function subscribeToChanges() {
    const channel = supabase
      .channel('waste_locations_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'waste_locations',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setLocations((current) => [payload.new as WasteLocation, ...current]);
          } else if (payload.eventType === 'UPDATE') {
            setLocations((current) =>
              current.map((loc) =>
                loc.id === payload.new.id ? (payload.new as WasteLocation) : loc
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setLocations((current) =>
              current.filter((loc) => loc.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  function filterLocations() {
    let filtered = [...locations];

    if (selectedType !== 'all') {
      filtered = filtered.filter((loc) => loc.type === selectedType);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (loc) =>
          loc.name.toLowerCase().includes(query) ||
          loc.address.toLowerCase().includes(query) ||
          loc.description.toLowerCase().includes(query)
      );
    }

    setFilteredLocations(filtered);
  }

  async function handleAddLocation(formData: LocationFormData) {
    const { error } = await supabase.from('waste_locations').insert([
      {
        ...formData,
        accepted_materials: formData.accepted_materials,
      },
    ]);

    if (error) {
      console.error('Error adding location:', error);
      throw error;
    }
  }

  async function handleDeleteLocation(id: string) {
    if (!confirm('Are you sure you want to delete this location?')) return;

    const { error } = await supabase
      .from('waste_locations')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting location:', error);
    }
  }

  const types = [
    { value: 'all', label: 'All Types' },
    { value: 'recycling', label: 'Recycling' },
    { value: 'composting', label: 'Composting' },
    { value: 'hazardous', label: 'Hazardous Waste' },
    { value: 'electronics', label: 'Electronics' },
    { value: 'textile', label: 'Textile' },
    { value: 'landfill', label: 'Landfill' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-green-600 p-2 rounded-lg">
                <Leaf className="text-white" size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Sustainable Resource Locator
                </h1>
                <p className="text-gray-600 mt-1">
                  Find waste management facilities near you
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors shadow-md hover:shadow-lg"
            >
              <Plus size={20} />
              <span>Add Location</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white shadow-sm"
              />
            </div>

            <div className="relative sm:w-64">
              <Filter
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white shadow-sm cursor-pointer"
              >
                {types.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              <span className="font-semibold text-gray-900">
                {filteredLocations.length}
              </span>{' '}
              {filteredLocations.length === 1 ? 'location' : 'locations'} found
            </p>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Live updates enabled</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : filteredLocations.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-white rounded-lg shadow-md p-12 max-w-md mx-auto">
              <Leaf className="mx-auto text-gray-400 mb-4" size={48} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No locations found
              </h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your search or filters, or add a new location.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                Add First Location
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLocations.map((location) => (
              <LocationCard
                key={location.id}
                location={location}
                onDelete={handleDeleteLocation}
              />
            ))}
          </div>
        )}
      </main>

      <AddLocationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddLocation}
      />
    </div>
  );
}

export default App;
