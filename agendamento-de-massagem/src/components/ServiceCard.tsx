import React from 'react';
import { MassageService } from '../types';
import { Clock, DollarSign, Sparkles } from 'lucide-react';

interface ServiceCardProps {
  service: MassageService;
  selected: boolean;
  onSelect: (service: MassageService) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, selected, onSelect }) => {
  const getColorClasses = (color: string) => {
    switch (color) {
      case 'emerald':
        return {
          border: selected ? 'border-emerald-600 bg-emerald-50/50' : 'border-stone-200 hover:border-emerald-300',
          accent: 'text-emerald-700 bg-emerald-50',
          badge: 'bg-emerald-600 text-white',
          radio: 'border-emerald-600 text-emerald-600'
        };
      case 'teal':
        return {
          border: selected ? 'border-teal-600 bg-teal-50/50' : 'border-stone-200 hover:border-teal-300',
          accent: 'text-teal-700 bg-teal-50',
          badge: 'bg-teal-600 text-white',
          radio: 'border-teal-600 text-teal-600'
        };
      case 'amber':
        return {
          border: selected ? 'border-amber-600 bg-amber-50/50' : 'border-stone-200 hover:border-amber-300',
          accent: 'text-amber-700 bg-amber-50',
          badge: 'bg-amber-600 text-white',
          radio: 'border-amber-600 text-amber-600'
        };
      case 'indigo':
        return {
          border: selected ? 'border-indigo-600 bg-indigo-50/50' : 'border-stone-200 hover:border-indigo-300',
          accent: 'text-indigo-700 bg-indigo-50',
          badge: 'bg-indigo-600 text-white',
          radio: 'border-indigo-600 text-indigo-600'
        };
      case 'rose':
        return {
          border: selected ? 'border-rose-600 bg-rose-50/50' : 'border-stone-200 hover:border-rose-300',
          accent: 'text-rose-700 bg-rose-50',
          badge: 'bg-rose-600 text-white',
          radio: 'border-rose-600 text-rose-600'
        };
      default:
        return {
          border: selected ? 'border-stone-600 bg-stone-50' : 'border-stone-200 hover:border-stone-300',
          accent: 'text-stone-700 bg-stone-100',
          badge: 'bg-stone-600 text-white',
          radio: 'border-stone-600 text-stone-600'
        };
    }
  };

  const style = getColorClasses(service.color);

  return (
    <div
      onClick={() => onSelect(service)}
      className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 select-none ${style.border} ${
        selected ? 'shadow-sm translate-y-[-2px]' : 'bg-white hover:bg-stone-50/30'
      }`}
      id={`service_card_${service.id}`}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${style.accent}`}>
            <Sparkles className="w-3.1 h-3.1" />
            {service.name}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-stone-900 font-bold bg-stone-100 px-3 py-1 rounded-full text-sm">
          <DollarSign className="w-3.5 h-3.5 text-stone-500" />
          R$ {service.price}
        </div>
      </div>

      <p className="text-stone-600 text-sm leading-relaxed mb-4">
        {service.description}
      </p>

      <div className="flex items-center justify-between text-xs text-stone-500 pt-3 border-t border-stone-100">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-stone-400" />
          <span>Duração: <strong className="text-stone-700">{service.duration} minutos</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selected ? style.radio : 'border-stone-300'}`}>
            {selected && <span className={`w-2 h-2 rounded-full ${service.color === 'emerald' ? 'bg-emerald-600' : service.color === 'teal' ? 'bg-teal-600' : service.color === 'amber' ? 'bg-amber-600' : service.color === 'indigo' ? 'bg-indigo-600' : 'bg-rose-600'}`} />}
          </span>
          <span className={`font-medium ${selected ? 'text-stone-800' : 'text-stone-400'}`}>
            {selected ? 'Selecionado' : 'Selecionar'}
          </span>
        </div>
      </div>
    </div>
  );
};
