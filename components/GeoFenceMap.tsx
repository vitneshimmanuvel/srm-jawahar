
import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Search, Activity, AlertCircle, X, Battery, Edit, Save, Sliders, Map as MapIcon, Move, Plus, Trash2 } from 'lucide-react';
import { Employee, UserRole, Zone } from '../types';
import * as L from 'leaflet';

// Coordinates for Erode, Tamil Nadu
const MAP_CENTER = { lat: 11.3410, lng: 77.7172 };

const INITIAL_ZONES: Zone[] = [
    { id: 'z1', name: 'Main Branch (Brough Rd)', lat: 11.3420, lng: 77.7250, radius: 400, color: '#16a34a' },
    { id: 'z2', name: 'Factory Unit (Perundurai)', lat: 11.2750, lng: 77.5850, radius: 800, color: '#ea580c' },
    { id: 'z3', name: 'Bhavani Outlet', lat: 11.4450, lng: 77.6850, radius: 300, color: '#2563eb' },
    { id: 'z4', name: 'Gobi Branch', lat: 11.4550, lng: 77.4350, radius: 300, color: '#9333ea' },
];

interface TimelineEvent {
    id: string;
    time: string;
    title: string;
    description: string;
    type: 'check-in' | 'check-out' | 'movement' | 'alert' | 'system';
}

interface EnhancedEmployee extends Employee {
    timeline: TimelineEvent[];
    shiftStart: string;
    shiftEnd?: string;
    lat: number;
    lng: number;
}

const initialEmployees: EnhancedEmployee[] = [
    { 
        id: 'E001', 
        name: 'Rajesh Kumar', 
        designation: 'Delivery Partner', 
        branch: 'Main', 
        location: 'Brough Road', 
        status: 'Present', 
        checkInTime: '08:55 AM',
        shiftStart: '09:00 AM',
        tracking: { status: 'INSIDE_ZONE', currentZone: 'Main Branch', batteryLevel: 85, speed: 0, lastUpdate: 'Just now' }, 
        avatarColor: 'bg-blue-500',
        lat: 11.3425, 
        lng: 77.7255,
        timeline: [
            { id: 't1', time: '08:55 AM', title: 'Checked In', description: 'Face ID verified at Main Branch Kiosk', type: 'check-in' },
            { id: 't2', time: '09:15 AM', title: 'Task Assigned', description: 'Assigned delivery #DLV-402', type: 'system' },
        ]
    },
    { 
        id: 'E002', 
        name: 'Priya Sundar', 
        designation: 'Sales Executive', 
        branch: 'Bhavani', 
        location: 'Bhavani Town', 
        status: 'Present', 
        checkInTime: '09:02 AM',
        shiftStart: '09:00 AM',
        tracking: { status: 'INSIDE_ZONE', currentZone: 'Bhavani Outlet', batteryLevel: 92, speed: 0, lastUpdate: '1 min ago' }, 
        avatarColor: 'bg-pink-500',
        lat: 11.4452,
        lng: 77.6852,
        timeline: [
            { id: 't1', time: '09:02 AM', title: 'Checked In', description: 'Mobile Geo-Checkin verified', type: 'check-in' },
        ]
    },
    { 
        id: 'E003', 
        name: 'Amit Singh', 
        designation: 'Logistics Driver', 
        branch: 'Logistics', 
        location: 'In Transit', 
        status: 'Present', 
        checkInTime: '07:30 AM',
        shiftStart: '07:30 AM',
        tracking: { status: 'IN_TRANSIT', batteryLevel: 45, speed: 42, lastUpdate: 'Live', alert: 'ROUTE_DEVIATION' }, 
        avatarColor: 'bg-orange-500',
        lat: 11.3000,
        lng: 77.6500, // Somewhere between Perundurai and Erode
        timeline: [
             { id: 't1', time: '07:30 AM', title: 'Checked In', description: 'Factory Gate Biometric', type: 'check-in' },
             { id: 't2', time: '08:00 AM', title: 'Transit Started', description: 'Vehicle TN-33-AB-1234 moving towards Erode', type: 'movement' },
        ]
    },
    { 
        id: 'E004', 
        name: 'Sara Khan', 
        designation: 'Factory Manager', 
        branch: 'Factory', 
        location: 'Perundurai', 
        status: 'Present', 
        checkInTime: '08:45 AM',
        shiftStart: '09:00 AM',
        tracking: { status: 'INSIDE_ZONE', currentZone: 'Factory', batteryLevel: 60, speed: 0, lastUpdate: '2 mins ago' }, 
        avatarColor: 'bg-purple-500',
        lat: 11.2755,
        lng: 77.5855,
        timeline: [
             { id: 't1', time: '08:45 AM', title: 'Checked In', description: 'Factory Admin Block', type: 'check-in' },
        ]
    },
    { 
        id: 'E005', 
        name: 'Manoj P.', 
        designation: 'Delivery', 
        branch: 'Main', 
        location: 'Solar Junction', 
        status: 'Absent', 
        checkInTime: '-',
        shiftStart: '09:00 AM',
        tracking: { status: 'OUTSIDE_ZONE', batteryLevel: 12, speed: 0, lastUpdate: '10 mins ago', alert: 'NO_SHOW' }, 
        avatarColor: 'bg-gray-500',
        lat: 11.3200,
        lng: 77.7500,
        timeline: []
    },
];

interface GeoFenceMapProps {
    userRole?: UserRole;
    zones?: Zone[];
    setZones?: React.Dispatch<React.SetStateAction<Zone[]>>;
}

const GeoFenceMap: React.FC<GeoFenceMapProps> = ({ userRole, zones: propZones, setZones: propSetZones }) => {
  const [employees, setEmployees] = useState(initialEmployees);
  const [localZones, setLocalZones] = useState<Zone[]>(INITIAL_ZONES);
  
  // Use props if provided, otherwise fallback to local state
  const zones = propZones || localZones;
  const setZones = propSetZones || setLocalZones;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'ALERT' | 'TRANSIT'>('ALL');
  const [detailTab, setDetailTab] = useState<'STATUS' | 'TIMELINE'>('STATUS');
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
  
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const zoneLayersRef = useRef<L.Layer[]>([]);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const selectedEmployee = employees.find(e => e.id === selectedId);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView([MAP_CENTER.lat, MAP_CENTER.lng], 11);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    mapRef.current = map;

    return () => {
        map.remove();
        mapRef.current = null;
    };
  }, []);

  // Update Zones
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    // Clear existing zones
    zoneLayersRef.current.forEach(layer => layer.remove());
    zoneLayersRef.current = [];

    zones.forEach(zone => {
        // Draw Circle
        const circle = L.circle([zone.lat, zone.lng], {
            color: zone.color,
            fillColor: zone.color,
            fillOpacity: isEditMode && editingZoneId === zone.id ? 0.3 : 0.1,
            radius: zone.radius,
            weight: isEditMode && editingZoneId === zone.id ? 3 : 1,
            dashArray: isEditMode && editingZoneId === zone.id ? '5, 5' : undefined
        }).addTo(map);

        circle.bindTooltip(`<b>${zone.name}</b>`, { direction: 'center', permanent: false, className: 'bg-transparent border-0 shadow-none text-xs font-bold' });
        circle.on('click', () => {
            if (isEditMode) setEditingZoneId(zone.id);
        });

        zoneLayersRef.current.push(circle);

        // If Edit Mode, add draggable markers
        if (isEditMode && userRole === UserRole.SUPERADMIN) {
            const centerMarkerIcon = L.divIcon({
                html: `<div class="w-6 h-6 bg-white border-2 border-gray-800 rounded-full flex items-center justify-center shadow-md cursor-move"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M19 9l3 3-3 3M15 19l-3 3-3-3M12 12h.01"/></svg></div>`,
                className: 'custom-div-icon',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            });

            const marker = L.marker([zone.lat, zone.lng], { 
                icon: centerMarkerIcon,
                draggable: true 
            }).addTo(map);

            marker.on('dragstart', () => setEditingZoneId(zone.id));
            marker.on('drag', (e) => {
                const newPos = (e.target as L.Marker).getLatLng();
                // Update circle visually immediately for smooth feel
                circle.setLatLng(newPos);
            });
            marker.on('dragend', (e) => {
                const newPos = (e.target as L.Marker).getLatLng();
                setZones(prev => prev.map(z => z.id === zone.id ? { ...z, lat: newPos.lat, lng: newPos.lng } : z));
            });

            zoneLayersRef.current.push(marker);
        }
    });
  }, [zones, isEditMode, editingZoneId, userRole, setZones]);

  // Update Markers based on employees and filter
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    const filteredEmployees = employees.filter(emp => {
        if (userRole === UserRole.BRANCH_MANAGER && emp.branch !== 'Main') return false;
        if (filter === 'ALERT') return emp.tracking?.alert;
        if (filter === 'TRANSIT') return emp.tracking?.status === 'IN_TRANSIT';
        return true;
    });

    // Helper to get marker colors
    const getStatusColor = (status?: string, alert?: string) => {
        if (alert) return 'bg-red-500 border-red-300 shadow-red-200';
        switch (status) {
            case 'INSIDE_ZONE': return 'bg-green-500 border-green-300 shadow-green-200';
            case 'IN_TRANSIT': return 'bg-blue-500 border-blue-300 shadow-blue-200';
            case 'OUTSIDE_ZONE': return 'bg-red-500 border-red-300 shadow-red-200';
            default: return 'bg-gray-400 border-gray-300 shadow-gray-200';
        }
    };

    filteredEmployees.forEach(emp => {
        const colorClass = getStatusColor(emp.tracking?.status, emp.tracking?.alert);
        
        // Custom HTML Marker with Color Coding
        const iconHtml = `
            <div class="relative group">
                <div class="w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-xs relative z-10 ${colorClass} transition-colors duration-300">
                    ${emp.name.split(' ').map(n => n[0]).join('')}
                </div>
                ${emp.tracking?.status === 'IN_TRANSIT' || emp.tracking?.alert ? `<div class="absolute -inset-1 rounded-full ${colorClass} opacity-40 animate-ping"></div>` : ''}
                <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-1 bg-black/20 rounded-full blur-[2px]"></div>
            </div>
        `;

        const customIcon = L.divIcon({
            html: iconHtml,
            className: 'custom-div-icon',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            tooltipAnchor: [0, -12]
        });

        // Interactive Tooltip Logic
        const tooltipContent = `
            <div class="text-center font-sans px-2 py-1">
                <p class="font-bold text-gray-800 text-sm mb-0 leading-tight">${emp.name}</p>
                <p class="text-[10px] uppercase tracking-wider font-bold ${emp.tracking?.status === 'OUTSIDE_ZONE' || emp.tracking?.alert ? 'text-red-500' : 'text-gray-500'}">
                    ${emp.tracking?.alert ? emp.tracking.alert.replace('_', ' ') : emp.tracking?.status?.replace('_', ' ')}
                </p>
            </div>
        `;

        if (markersRef.current[emp.id]) {
            const marker = markersRef.current[emp.id];
            marker.setLatLng([emp.lat, emp.lng]);
            marker.setIcon(customIcon);
            // Update tooltip content
            marker.setTooltipContent(tooltipContent);
        } else {
            const marker = L.marker([emp.lat, emp.lng], { icon: customIcon }).addTo(map);
            marker.bindTooltip(tooltipContent, { 
                direction: 'top', 
                className: 'leaflet-popup-content-wrapper', // Reuse existing class for basic styling
                opacity: 1,
                offset: [0, -4]
            });
            
            marker.on('click', () => {
                setSelectedId(emp.id);
                setDetailTab('STATUS');
                map.flyTo([emp.lat, emp.lng], 14, { duration: 1.5 });
            });
            markersRef.current[emp.id] = marker;
        }
    });

    // Cleanup removed markers
    Object.keys(markersRef.current).forEach(id => {
        if (!filteredEmployees.find(e => e.id === id)) {
            markersRef.current[id].remove();
            delete markersRef.current[id];
        }
    });

  }, [employees, filter, userRole]);

  // Simulate Movement
  useEffect(() => {
    const interval = setInterval(() => {
        setEmployees(prev => prev.map(emp => {
            if (emp.tracking?.status === 'IN_TRANSIT') {
                return {
                    ...emp,
                    lat: emp.lat + (Math.random() - 0.5) * 0.002,
                    lng: emp.lng + (Math.random() - 0.5) * 0.002
                };
            }
            return emp;
        }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleZoneChange = (id: string, field: keyof Zone, value: string | number) => {
      setZones(prev => prev.map(z => z.id === id ? { ...z, [field]: value } : z));
  };

  const handleAddZone = () => {
    if (!mapRef.current) return;
    const center = mapRef.current.getCenter();
    const newId = `z${Date.now()}`;
    const newZone: Zone = {
        id: newId,
        name: 'New Branch',
        lat: center.lat,
        lng: center.lng,
        radius: 500,
        color: '#6366f1'
    };
    setZones(prev => [...prev, newZone]);
    setEditingZoneId(newId);
  };

  const handleDeleteZone = (id: string) => {
    if(confirm('Are you sure you want to delete this branch?')) {
        setZones(prev => prev.filter(z => z.id !== id));
        if(editingZoneId === id) setEditingZoneId(null);
    }
  };

  return (
    <div className="flex h-full bg-gray-100 rounded-2xl overflow-hidden border border-gray-200 relative animate-in fade-in">
        
        {/* SIDEBAR */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col z-10 shadow-xl">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {isEditMode ? <Sliders size={18} className="text-srm-orange" /> : <Activity size={18} className="text-srm-red" />}
                        {isEditMode ? 'Zone Editor' : (userRole === UserRole.BRANCH_MANAGER ? 'My Branch' : 'Live Command')}
                    </div>
                    {userRole === UserRole.SUPERADMIN && (
                        <button 
                            onClick={() => {
                                setIsEditMode(!isEditMode);
                                setEditingZoneId(null);
                            }}
                            className={`p-1.5 rounded-lg transition-colors ${isEditMode ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}
                            title={isEditMode ? "Save Changes" : "Edit Zones"}
                        >
                            {isEditMode ? <Save size={16} /> : <Edit size={16} />}
                        </button>
                    )}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                    {isEditMode ? 'Add, Drag or Edit Branches' : (userRole === UserRole.BRANCH_MANAGER ? 'Monitoring Main Branch staff' : 'Monitoring 25 active branches')}
                </p>
                
                {/* Search - Hide in Edit Mode */}
                {!isEditMode && (
                    <div className="mt-3 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input 
                            type="text" 
                            placeholder="Search employee or vehicle..." 
                            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-srm-red/20"
                        />
                    </div>
                )}
            </div>

            {/* Content Switcher: Zones List (Edit Mode) vs Employee List (View Mode) */}
            {isEditMode ? (
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                     <button 
                        onClick={handleAddZone}
                        className="w-full py-2 mb-2 bg-srm-red text-white rounded-lg flex items-center justify-center gap-2 text-sm font-bold shadow-sm hover:bg-red-700 transition-colors"
                    >
                        <Plus size={16} /> Add New Branch
                    </button>

                    {zones.map(zone => (
                        <div 
                            key={zone.id}
                            onClick={() => {
                                setEditingZoneId(zone.id);
                                if(mapRef.current) mapRef.current.setView([zone.lat, zone.lng], 14);
                            }}
                            className={`p-3 rounded-xl border transition-all ${editingZoneId === zone.id ? 'bg-orange-50 border-orange-200 shadow-sm' : 'bg-white border-gray-100 hover:border-gray-200'}`}
                        >
                            <div className="flex justify-between items-center mb-2">
                                {editingZoneId === zone.id ? (
                                    <input 
                                        type="text" 
                                        value={zone.name}
                                        onChange={(e) => handleZoneChange(zone.id, 'name', e.target.value)}
                                        className="font-bold text-xs text-gray-800 uppercase tracking-wide bg-white border border-orange-200 rounded px-1 w-full mr-2"
                                    />
                                ) : (
                                    <span className="font-bold text-xs text-gray-800 uppercase tracking-wide truncate flex-1">{zone.name}</span>
                                )}
                                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: zone.color }}></div>
                            </div>
                            
                            {editingZoneId === zone.id ? (
                                <div className="space-y-2 animate-in slide-in-from-left-2">
                                    <div>
                                        <label className="text-[10px] text-gray-500 font-bold block mb-1">Radius (meters)</label>
                                        <input 
                                            type="range" 
                                            min="100" max="2000" step="50"
                                            value={zone.radius}
                                            onChange={(e) => handleZoneChange(zone.id, 'radius', parseInt(e.target.value))}
                                            className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-srm-orange"
                                        />
                                        <div className="text-right text-xs font-mono text-gray-600">{zone.radius}m</div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-[10px] text-gray-500 font-bold block mb-1">Lat</label>
                                            <input 
                                                type="number" 
                                                value={zone.lat}
                                                onChange={(e) => handleZoneChange(zone.id, 'lat', parseFloat(e.target.value))}
                                                className="w-full px-2 py-1 text-xs border rounded bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-gray-500 font-bold block mb-1">Lng</label>
                                            <input 
                                                type="number" 
                                                value={zone.lng}
                                                onChange={(e) => handleZoneChange(zone.id, 'lng', parseFloat(e.target.value))}
                                                className="w-full px-2 py-1 text-xs border rounded bg-white"
                                            />
                                        </div>
                                    </div>
                                    <div className="pt-2 flex justify-end">
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleDeleteZone(zone.id); }}
                                            className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1"
                                        >
                                            <Trash2 size={12} /> Delete Branch
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <MapIcon size={12} />
                                    <span>{zone.radius}m radius</span>
                                </div>
                            )}
                        </div>
                    ))}
                    <div className="p-3 bg-blue-50 text-blue-700 text-xs rounded-lg flex items-start gap-2">
                        <Move size={14} className="mt-0.5 shrink-0" />
                        <p>Tip: Add a branch, then drag the marker on map to set exact location.</p>
                    </div>
                </div>
            ) : (
                <>
                    {/* Filters */}
                    <div className="flex p-2 gap-2 border-b border-gray-100">
                        {['ALL', 'ALERT', 'TRANSIT'].map(f => (
                            <button 
                                key={f}
                                onClick={() => setFilter(f as any)}
                                className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-colors ${filter === f ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>

                    {/* Employee List */}
                    <div className="flex-1 overflow-y-auto">
                        {employees
                            .filter(e => {
                                if (userRole === UserRole.BRANCH_MANAGER && e.branch !== 'Main') return false;
                                if (filter === 'ALERT') return e.tracking?.alert;
                                if (filter === 'TRANSIT') return e.tracking?.status === 'IN_TRANSIT';
                                return true;
                            })
                            .map(emp => (
                            <div 
                                key={emp.id}
                                onClick={() => {
                                    setSelectedId(emp.id);
                                    if(mapRef.current) mapRef.current.flyTo([emp.lat, emp.lng], 15);
                                }}
                                className={`p-4 border-b border-gray-50 cursor-pointer transition-colors ${selectedId === emp.id ? 'bg-red-50' : 'hover:bg-gray-50'}`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full ${emp.avatarColor} text-white flex items-center justify-center font-bold text-xs shadow-sm`}>
                                            {emp.name.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-800">{emp.name}</h4>
                                            <p className="text-xs text-gray-500">{emp.designation}</p>
                                        </div>
                                    </div>
                                    {emp.tracking?.status === 'INSIDE_ZONE' && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                                    {emp.tracking?.status === 'IN_TRANSIT' && <span className="w-2 h-2 rounded-full bg-blue-50 animate-pulse"></span>}
                                    {(emp.tracking?.status === 'OUTSIDE_ZONE' || emp.tracking?.alert) && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>}
                                </div>
                                
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-gray-500 flex items-center gap-1">
                                        <MapPin size={10} /> {emp.location}
                                    </span>
                                    {emp.tracking?.alert && (
                                        <span className="text-red-600 font-bold bg-red-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                            <AlertCircle size={10} /> {emp.tracking.alert.replace('_', ' ')}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>

        {/* MAP AREA */}
        <div className="flex-1 relative bg-gray-200">
             <div ref={mapContainerRef} className="absolute inset-0 z-0 outline-none" />

             {/* Overlay Detail Panel */}
             {selectedEmployee && !isEditMode && (
                 <div className="absolute top-4 right-4 w-80 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-100 p-0 overflow-hidden z-[500] animate-in slide-in-from-right-10">
                    <div className="h-24 bg-gradient-to-r from-srm-red to-orange-500 relative">
                        <button 
                            onClick={() => setSelectedId(null)}
                            className="absolute top-2 right-2 p-1.5 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"
                        >
                            <X size={16} />
                        </button>
                        <div className="absolute -bottom-6 left-6">
                             <div className={`w-16 h-16 rounded-2xl ${selectedEmployee.avatarColor} border-4 border-white shadow-md flex items-center justify-center text-white text-xl font-bold`}>
                                 {selectedEmployee.name.split(' ').map(n=>n[0]).join('')}
                             </div>
                        </div>
                    </div>
                    
                    <div className="pt-8 px-6 pb-4">
                        <h3 className="text-lg font-bold text-gray-900">{selectedEmployee.name}</h3>
                        <p className="text-sm text-gray-500 mb-4">{selectedEmployee.designation} • {selectedEmployee.branch}</p>

                        <div className="flex border-b border-gray-100 mb-4">
                            <button 
                                onClick={() => setDetailTab('STATUS')}
                                className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wide transition-colors ${detailTab === 'STATUS' ? 'text-srm-red border-b-2 border-srm-red' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                Live Status
                            </button>
                            <button 
                                onClick={() => setDetailTab('TIMELINE')}
                                className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wide transition-colors ${detailTab === 'TIMELINE' ? 'text-srm-red border-b-2 border-srm-red' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                Timeline
                            </button>
                        </div>

                        {detailTab === 'STATUS' ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                        <div className="flex items-center gap-2 text-gray-500 mb-1">
                                            <Battery size={14} /> <span className="text-xs">Battery</span>
                                        </div>
                                        <span className={`font-bold ${selectedEmployee.tracking?.batteryLevel && selectedEmployee.tracking.batteryLevel < 20 ? 'text-red-500' : 'text-gray-800'}`}>
                                            {selectedEmployee.tracking?.batteryLevel}%
                                        </span>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                        <div className="flex items-center gap-2 text-gray-500 mb-1">
                                            <Navigation size={14} /> <span className="text-xs">Speed</span>
                                        </div>
                                        <span className="font-bold text-gray-800">{selectedEmployee.tracking?.speed} km/h</span>
                                    </div>
                                </div>
                                
                                <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs text-blue-600 font-bold uppercase">Current Zone</span>
                                        <span className="text-[10px] text-blue-400">{selectedEmployee.tracking?.lastUpdate}</span>
                                    </div>
                                    <p className="font-semibold text-gray-800">{selectedEmployee.tracking?.currentZone || 'Unknown'}</p>
                                </div>

                                 <div className="grid grid-cols-2 gap-3">
                                    <div className="text-center">
                                        <p className="text-xs text-gray-400">Shift Start</p>
                                        <p className="font-mono font-medium text-gray-800">{selectedEmployee.shiftStart}</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-xs text-gray-400">Last Active</p>
                                        <p className="font-mono font-medium text-gray-800">{selectedEmployee.checkInTime}</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                {selectedEmployee.timeline.map((event, i) => (
                                    <div key={event.id} className="flex gap-3 relative">
                                        {i !== selectedEmployee.timeline.length - 1 && (
                                            <div className="absolute top-2 left-[5px] w-0.5 h-full bg-gray-100"></div>
                                        )}
                                        <div className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                                            event.type === 'check-in' ? 'bg-green-500' : 
                                            event.type === 'alert' ? 'bg-red-500' : 'bg-gray-300'
                                        }`}></div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-mono mb-0.5">{event.time}</p>
                                            <p className="text-sm font-bold text-gray-800">{event.title}</p>
                                            <p className="text-xs text-gray-500">{event.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                 </div>
             )}
        </div>
    </div>
  );
};

export default GeoFenceMap;
