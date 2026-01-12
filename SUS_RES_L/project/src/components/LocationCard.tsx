import { MapPin, Phone, Mail, Clock, Trash2 } from 'lucide-react';
import type { WasteLocation } from '../types/database';

interface LocationCardProps {
  location: WasteLocation;
  onDelete?: (id: string) => void;
}

export function LocationCard({ location, onDelete }: LocationCardProps) {
  const materials = Array.isArray(location.accepted_materials)
    ? location.accepted_materials
    : [];

  const typeColors: Record<string, string> = {
    recycling: 'bg-green-100 text-green-800 border-green-300',
    composting: 'bg-amber-100 text-amber-800 border-amber-300',
    hazardous: 'bg-red-100 text-red-800 border-red-300',
    electronics: 'bg-blue-100 text-blue-800 border-blue-300',
    textile: 'bg-purple-100 text-purple-800 border-purple-300',
    landfill: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  const colorClass = typeColors[location.type] || 'bg-gray-100 text-gray-800 border-gray-300';

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{location.name}</h3>
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${colorClass}`}>
            {location.type.charAt(0).toUpperCase() + location.type.slice(1)}
          </span>
        </div>
        {onDelete && (
          <button
            onClick={() => onDelete(location.id)}
            className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
            aria-label="Delete location"
          >
            <Trash2 size={20} />
          </button>
        )}
      </div>

      {location.description && (
        <p className="text-gray-600 mb-4">{location.description}</p>
      )}

      <div className="space-y-2 mb-4">
        <div className="flex items-start text-gray-700">
          <MapPin size={18} className="mr-2 mt-1 flex-shrink-0 text-gray-500" />
          <span className="text-sm">{location.address}</span>
        </div>

        {location.contact_phone && (
          <div className="flex items-center text-gray-700">
            <Phone size={18} className="mr-2 flex-shrink-0 text-gray-500" />
            <span className="text-sm">{location.contact_phone}</span>
          </div>
        )}

        {location.contact_email && (
          <div className="flex items-center text-gray-700">
            <Mail size={18} className="mr-2 flex-shrink-0 text-gray-500" />
            <span className="text-sm">{location.contact_email}</span>
          </div>
        )}

        {location.operating_hours && (
          <div className="flex items-start text-gray-700">
            <Clock size={18} className="mr-2 mt-1 flex-shrink-0 text-gray-500" />
            <span className="text-sm">{location.operating_hours}</span>
          </div>
        )}
      </div>

      {materials.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Accepted Materials:</h4>
          <div className="flex flex-wrap gap-2">
            {materials.map((material, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
              >
                {String(material)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
