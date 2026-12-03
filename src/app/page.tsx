"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import {
  Home as HomeIcon,
  Sofa,
  Sun,
  Sunset,
  Moon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  MapPin,
  Compass,
  FlipHorizontal2,
  FlipVertical2,
  Layers,
  ArrowUpCircle,
  Move,
  Archive,
} from "lucide-react";
import { HeaderBar } from "@/components/ui/HeaderBar";
import { YoutubeBgmPlayer } from "@/components/ui/YoutubeBgmPlayer";
import { GameContainer } from "@/components/game/GameContainer";
import { PhaserCanvasHandle } from "@/components/game/PhaserCanvas";
import {
  WorldViewMode,
  TimeOfDay,
  mapOutfitAssetToCharacterKey,
} from "@/types/game";
import { RightHudDrawer } from "@/components/ui/RightHudDrawer";
import { ChatBubbleInput } from "@/components/ui/ChatBubbleInput";
import { PetCard } from "@/components/ui/PetCard";
import { ShopModal } from "@/components/ui/ShopModal";
import { InventoryModal } from "@/components/ui/InventoryModal";
import { CharacterStatsModal } from "@/components/ui/CharacterStatsModal";
import { DepositModal } from "@/components/ui/DepositModal";
import { CreateQuestModal } from "@/components/ui/CreateQuestModal";

import { useRoomSocket } from "@/hooks/useRoomSocket";
import { soundEngine } from "@/utils/soundEngine";
import { coupleService } from "@/services/coupleService";
import { userService } from "@/services/userService";
import { questService } from "@/services/questService";
import { economyService } from "@/services/economyService";
import { inventoryService } from "@/services/inventoryService";
import { stickyNoteService } from "@/services/stickyNoteService";
import { petService } from "@/services/petService";
import { dailyLearningService } from "@/services/dailyLearningService";

import { CoupleResponse } from "@/types/couple";
import { UserResponse } from "@/types/user";
import { QuestResponse, CreateQuestRequest } from "@/types/quest";
import {
  ItemResponse,
  CoupleInventoryResponse,
  PurchaseItemRequest,
} from "@/types/inventory";
import { PetResponse } from "@/types/pet";
import { DailyLearningResponse, CreateDailyLearningRequest } from "@/types/journal";
import {
  StickyNoteResponse,
  CreateStickyNoteRequest,
  PositionSync,
  ChatMessage,
} from "@/types/interaction";

export default function Home() {
  const phaserRef = useRef<PhaserCanvasHandle>(null);

  // Core Data States
  const [couple, setCouple] = useState<CoupleResponse | null>(null);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number>(1);
  const [quests, setQuests] = useState<QuestResponse[]>([]);
  const [shopItems, setShopItems] = useState<ItemResponse[]>([]);
  const [inventory, setInventory] = useState<CoupleInventoryResponse[]>([]);
  const [notes, setNotes] = useState<StickyNoteResponse[]>([]);
  const [pet, setPet] = useState<PetResponse | null>(null);
  const [learnings, setLearnings] = useState<DailyLearningResponse[]>([]);

  // World & Camera States
  const [viewMode, setViewMode] = useState<WorldViewMode>("exterior");
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("sunset");
  const [currentFloor, setCurrentFloor] = useState<number>(1);
  const [placingDecor, setPlacingDecor] = useState<CoupleInventoryResponse | null>(null);
  const [inspectedDecor, setInspectedDecor] = useState<CoupleInventoryResponse | null>(null);
  const [upgradeTarget, setUpgradeTarget] = useState<CoupleInventoryResponse | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(true); // Start muted cleanly until user enables audio

  // UI Drawer & Modal States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"quests" | "notes" | "learnings">("quests");
  const [questLoading, setQuestLoading] = useState(true);
  const [questError, setQuestError] = useState<string | null>(null);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isCreateQuestOpen, setIsCreateQuestOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || users[0] || null,
    [users, currentUserId]
  );

  const partnerUser = useMemo(
    () => users.find((u) => u.id !== currentUser?.id) || null,
    [users, currentUser]
  );

  // Resolve real PNG asset URLs from BE data
  const houseAssetUrl = useMemo(() => {
    if (couple?.activeHouseItemId) {
      const match = shopItems.find((i) => i.id === couple.activeHouseItemId);
      if (match) return match.assetUrl;
    }
    const lvl = couple?.houseLevel || 1;
    if (lvl >= 4) return "/assets/houses/house_lv4_mansion_classic.png";
    if (lvl === 3) return "/assets/houses/house_lv3_eco_villa_modern.png";
    if (lvl === 2) return "/assets/houses/house_lv2_suburban_garden.png";
    return "/assets/houses/house_lv1_cottage_cozy.png";
  }, [couple, shopItems]);

  const carAssetUrl = useMemo(() => {
    if (!couple?.activeCarId) return null;
    const match = shopItems.find((i) => i.id === couple.activeCarId);
    return match ? match.assetUrl : null;
  }, [couple, shopItems]);

  const p1OutfitKey = useMemo(() => {
    const alex = users.find((u) => u.username.toLowerCase() === "alex") || users[0];
    const item = shopItems.find((i) => i.id === alex?.equippedOutfitId);
    return mapOutfitAssetToCharacterKey(item?.assetUrl);
  }, [users, shopItems]);

  const p2OutfitKey = useMemo(() => {
    const sam = users.find((u) => u.username.toLowerCase() === "sam") || users[1];
    const item = shopItems.find((i) => i.id === sam?.equippedOutfitId);
    return mapOutfitAssetToCharacterKey(item?.assetUrl);
  }, [users, shopItems]);

  const placedDecor = useMemo(
    () =>
      inventory.filter(
        (inv) =>
          inv.item.type === "DECOR" &&
          inv.gridX !== null &&
          inv.gridY !== null
      ),
    [inventory]
  );

  // WebSocket handlers
  const handlePartnerMovement = useCallback((data: PositionSync) => {
    phaserRef.current?.updatePartnerPosition(data);
  }, []);

  const handlePartnerChat = useCallback((data: ChatMessage) => {
    phaserRef.current?.showSpeechBubble(data);
  }, []);

  const roomId = couple ? String(couple.id) : "1";
  const userId = currentUser ? currentUser.id : 1;
  const username = currentUser ? currentUser.username : "alex";

  const { isConnected, sendMovement, sendChat } = useRoomSocket({
    roomId,
    userId,
    username,
    onMovementReceived: handlePartnerMovement,
    onChatReceived: handlePartnerChat,
  });

  // Load Initial Data from PostgreSQL backend
  const loadInitialData = useCallback(async () => {
    try {
      setQuestLoading(true);
      setQuestError(null);

      const coupleData = await coupleService.getByRoomName("our-home");
      setCouple(coupleData);

      const [
        usersData,
        questsData,
        itemsData,
        inventoryData,
        notesData,
        petData,
        learningsData,
      ] = await Promise.all([
        userService.getByCoupleId(coupleData.id),
        questService.getByCoupleId(coupleData.id),
        inventoryService.getItems(),
        inventoryService.getCoupleInventory(coupleData.id),
        stickyNoteService.getByCoupleId(coupleData.id),
        petService.getPet(coupleData.id),
        dailyLearningService.getByCoupleId(coupleData.id),
      ]);

      setUsers(usersData);
      setQuests(questsData);
      setShopItems(itemsData);
      setInventory(inventoryData);
      setNotes(notesData);
      setPet(petData);
      setLearnings(learningsData);
    } catch (err) {
      console.error("Failed to load initial data", err);
      setQuestError(
        "Không thể kết nối đến máy chủ Backend (Spring Boot). Vui lòng kiểm tra server port 8080."
      );
    } finally {
      setQuestLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Sync SFX mute state (YouTube BGM handles background music)
  useEffect(() => {
    soundEngine.setMuted(isMuted);
  }, [isMuted]);

  // Escape cancels Decor Placement / closes modals; [R] rotates placing decor
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "r" || e.key === "R") && placingDecor) {
        setPlacingDecor((prev) =>
          prev ? { ...prev, rotation: ((prev.rotation ?? 0) ^ 1) } : null
        );
        soundEngine.playPop();
        return;
      }
      if (e.key !== "Escape") return;
      if (placingDecor) {
        setPlacingDecor(null);
        showNotification("Đã thoát chế độ bài trí nội thất.");
      } else if (isShopOpen) setIsShopOpen(false);
      else if (isInventoryOpen) setIsInventoryOpen(false);
      else if (isStatsOpen) setIsStatsOpen(false);
      else if (isDepositOpen) setIsDepositOpen(false);
      else if (isCreateQuestOpen) setIsCreateQuestOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    placingDecor,
    isShopOpen,
    isInventoryOpen,
    isStatsOpen,
    isDepositOpen,
    isCreateQuestOpen,
    showNotification,
  ]);

  // Movement Broadcast
  const handleLocalMove = useCallback(
    (x: number, y: number, anim: string) => {
      sendMovement(x, y, anim);
    },
    [sendMovement]
  );

  // Chat Broadcast
  const handleLocalChat = (msg: string, emoji?: string) => {
    if (!currentUser) return;
    soundEngine.playPop();
    const chatMsg: ChatMessage = {
      coupleId: couple ? couple.id : 1,
      userId: currentUser.id,
      username: currentUser.username,
      message: msg,
      emoji: emoji || "",
      timestamp: new Date().toISOString(),
    };
    phaserRef.current?.showSpeechBubble(chatMsg);
    sendChat(msg, emoji);
  };

  // Complete Quest
  const handleCompleteQuest = async (questId: number) => {
    if (!currentUser) return;
    try {
      const res = await questService.completeQuest(questId);
      const goldAmount = res.quest?.goldReward || 50;
      phaserRef.current?.playGoldRewardFx(goldAmount);
      const bonusMsg = res.coOpBonusAwarded ? " (+20% Co-op Bonus!)" : "";
      showNotification(`+${goldAmount}G${bonusMsg}`);
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Thao tác thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Create Quest
  const handleCreateQuest = async (dto: CreateQuestRequest) => {
    try {
      await questService.createQuest(dto);
      setIsCreateQuestOpen(false);
      showNotification("✨ Đã tạo nhiệm vụ mới thành công!");
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể tạo nhiệm vụ";
      showNotification(`❌ ${message}`);
    }
  };

  // Sticky Note
  const handleAddNote = async (dto: CreateStickyNoteRequest) => {
    try {
      await stickyNoteService.createNote(dto);
      showNotification("Đã gửi lời nhắn lên bảng!");
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể gửi lời nhắn";
      showNotification(`❌ ${message}`);
    }
  };

  const handleDeleteNote = async (noteId: number) => {
    try {
      await stickyNoteService.deleteNote(noteId);
      showNotification("Đã xóa giấy nhắn.");
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể xóa giấy nhắn";
      showNotification(`❌ ${message}`);
    }
  };

  // Feed / Hydrate Pet
  const handleFeedPet = async () => {
    if (!couple) return;
    try {
      const updatedPet = await petService.feedPet({ coupleId: couple.id, amount: 20 });
      setPet(updatedPet);
      phaserRef.current?.playPetCareFx("feed");
      showNotification("Đã cho Bé Corgi ăn no nê!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể cho thú cưng ăn";
      showNotification(`❌ ${message}`);
    }
  };

  const handleDrinkPet = async () => {
    if (!couple) return;
    try {
      const updatedPet = await petService.feedPet({ coupleId: couple.id, amount: 15 });
      setPet(updatedPet);
      phaserRef.current?.playPetCareFx("drink");
      showNotification("Đã cho Bé Corgi uống nước mát!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể cho thú cưng uống";
      showNotification(`❌ ${message}`);
    }
  };

  // Add Daily Learning
  const handleAddLearning = async (dto: CreateDailyLearningRequest) => {
    try {
      await dailyLearningService.createLearning(dto);
      showNotification("Đã lưu bài học mới vào Sổ Tri Thức!");
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể lưu bài học";
      showNotification(`❌ ${message}`);
    }
  };

  // Purchase Item
  const handlePurchase = async (dto: PurchaseItemRequest) => {
    try {
      const purchased = await inventoryService.purchaseItem(dto);
      setIsShopOpen(false);
      setUpgradeTarget(null);
      await loadInitialData();
      if (dto.replaceInventoryId) {
        setViewMode("interior");
        showNotification(`✨ Đã nâng cấp & thay thế "${purchased.item.name}" tại chỗ!`);
      } else {
        showNotification(`Đã sở hữu "${purchased.item.name}"!`);
        if (purchased.item.type === "DECOR") {
          setViewMode("interior");
          setPlacingDecor(purchased);
          showNotification(`Click lên ô sàn gỗ để đặt "${purchased.item.name}"!`);
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Giao dịch thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Equip Owned Item (House, Car, Outfit)
  const handleEquipItem = async (inventoryId: number) => {
    if (!couple || !currentUser) return;
    try {
      const equipped = await inventoryService.equipItem({
        coupleId: couple.id,
        inventoryId,
        userId: currentUser.id,
      });
      showNotification(`✨ Đã trang bị "${equipped.item.name}"!`);
      if (equipped.item.type === "HOUSE" || equipped.item.type === "CAR") {
        setViewMode("exterior");
      }
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể trang bị";
      showNotification(`❌ ${message}`);
    }
  };

  // Start Interactive Decor Placement
  const handleStartPlaceDecor = (inv: CoupleInventoryResponse) => {
    setViewMode("interior");
    setPlacingDecor(inv);
    showNotification(`✨ Đang đặt "${inv.item.name}": Click vào ô sàn để chọn vị trí!`);
  };

  const handlePlaceDecorTile = async (
    inventoryId: number,
    gridX: number,
    gridY: number
  ) => {
    try {
      const rotation = placingDecor?.rotation ?? 0;
      const placed = await inventoryService.placeDecor(inventoryId, {
        slotCode: placingDecor?.slotCode || `ROOM_${gridX}_${gridY}`,
        gridX,
        gridY,
        rotation,
        floorNumber: currentFloor,
      });
      setPlacingDecor(null);
      showNotification(`Đã đặt "${placed.item.name}" tại (${gridX}, ${gridY}).`);
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể bài trí";
      showNotification(`❌ ${message}`);
    }
  };

  const handleRotatePlacingDecor = (axis: "horizontal" | "vertical") => {
    if (!placingDecor) return;
    soundEngine.playPop();
    setPlacingDecor((prev) => {
      if (!prev) return null;
      const cur = prev.rotation ?? 0;
      const next = axis === "horizontal" ? cur ^ 1 : cur ^ 2;
      return { ...prev, rotation: next };
    });
  };

  const handleUnplaceDecor = async (inventoryId: number) => {
    try {
      await inventoryService.unplaceDecor(inventoryId);
      showNotification("Đã cất đồ nội thất về kho.");
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Thao tác thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  const handleSelectPlacedDecor = (inv: CoupleInventoryResponse) => {
    if (placingDecor) return;
    soundEngine.playPop();
    setInspectedDecor(inv);
  };

  // Deposit to Couple Fund
  const handleDeposit = async (amount: number) => {
    if (!couple || !currentUser) return;
    try {
      await economyService.depositToCoupleFund(couple.id, {
        userId: currentUser.id,
        amount,
      });
      setIsDepositOpen(false);
      showNotification(`Đã chuyển ${amount.toLocaleString()}G vào Quỹ chung!`);
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Nạp quỹ thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Diegetic World Interaction Handlers
  const handleInteractDesk = useCallback(() => {
    setDrawerTab("learnings");
    setIsDrawerOpen(true);
    showNotification("Đang mở Sổ Nhật Ký Tri Thức.");
  }, [showNotification]);

  const handleInteractNotes = useCallback(() => {
    setDrawerTab("notes");
    setIsDrawerOpen(true);
    showNotification("Đang mở Bảng Giấy Nhắn.");
  }, [showNotification]);

  const handleInteractBed = useCallback(() => {
    setTimeOfDay("night");
    showNotification("Chúc ngủ ngon! Tổ ấm đã chuyển sang ban đêm ấm áp.");
  }, [showNotification]);

  const handleInteractSofa = useCallback(() => {
    showNotification("Đang thư giãn trên Sofa êm ái cùng nhau.");
  }, [showNotification]);

  const handleInteractCar = useCallback(() => {
    showNotification("Khởi động xe đi dạo hẹn hò cuối tuần!");
  }, [showNotification]);

  const handleCoupleHeart = useCallback(() => {
    sendChat("", ":heart:");
    showNotification("Khoảnh khắc ngọt ngào của hai bạn!");
  }, [sendChat, showNotification]);

  const handleEnterInterior = useCallback(() => {
    setViewMode("interior");
  }, []);

  const pendingQuestsCount = useMemo(
    () => quests.filter((q) => q.status === "PENDING").length,
    [quests]
  );

  return (
    <div className="w-screen h-screen overflow-hidden flex flex-col bg-[#0b1026] text-slate-100 font-sans select-none relative">
      {/* YouTube Background Music Player (1Cvj7lMciFk) */}
      <YoutubeBgmPlayer isMuted={isMuted} videoId="1Cvj7lMciFk" startSeconds={0} />

      {/* Toast Notification */}
      {notification && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-600/95 to-purple-600/95 text-white font-semibold text-xs shadow-2xl backdrop-blur-md border border-white/25 animate-bounce">
          {notification}
        </div>
      )}

      {/* Top Glassmorphic Header */}
      <HeaderBar
        couple={couple}
        currentUser={currentUser}
        partnerUser={partnerUser}
        onSwitchUser={(user) => {
          setCurrentUserId(user.id);
          showNotification(`Đã chuyển điều khiển sang: ${user.username}`);
        }}
        onOpenShop={() => setIsShopOpen(true)}
        onOpenInventory={() => setIsInventoryOpen(true)}
        onOpenStats={() => setIsStatsOpen(true)}
        onOpenDeposit={() => setIsDepositOpen(true)}
        isWsConnected={isConnected}
        isMuted={isMuted}
        onToggleMute={() => {
          setIsMuted((prev) => {
            const next = !prev;
            if (!next) {
              soundEngine.setMuted(false);
              soundEngine.playPop();
            }
            return next;
          });
        }}
      />

      {/* Fullscreen Interactive World Stage */}
      <div className="flex-1 w-full h-full relative overflow-hidden">
        <GameContainer
          canvasRef={phaserRef}
          viewMode={viewMode}
          timeOfDay={timeOfDay}
          currentFloor={currentFloor}
          houseAssetUrl={houseAssetUrl}
          houseLevel={couple?.houseLevel || 1}
          carAssetUrl={carAssetUrl}
          p1OutfitKey={p1OutfitKey}
          p2OutfitKey={p2OutfitKey}
          placedDecor={placedDecor}
          notes={notes}
          pet={pet}
          placingDecor={placingDecor}
          onLocalMove={handleLocalMove}
          onInteractDesk={handleInteractDesk}
          onInteractNotes={handleInteractNotes}
          onInteractPet={handleFeedPet}
          onInteractBed={handleInteractBed}
          onInteractSofa={handleInteractSofa}
          onInteractCar={handleInteractCar}
          onCoupleHeart={handleCoupleHeart}
          onEnterInterior={handleEnterInterior}
          onPlaceDecorTile={handlePlaceDecorTile}
          onSelectPlacedDecor={handleSelectPlacedDecor}
        />

        {/* Top-Left Minimalist Icon-Only World & Atmosphere Switcher */}
        <div className="absolute top-3.5 left-3.5 z-30 flex items-center gap-2">
          <div className="flex items-center p-1 rounded-full bg-[#0d0b1a]/80 backdrop-blur-xl border border-white/15 shadow-xl gap-0.5">
            <button
              onClick={() => {
                setPlacingDecor(null);
                setViewMode("exterior");
              }}
              title="Sân Vườn & Ngôi Nhà"
              className={`p-2 rounded-full transition ${
                viewMode === "exterior"
                  ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <HomeIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("interior")}
              title="Bên Trong Phòng"
              className={`p-2 rounded-full transition ${
                viewMode === "interior"
                  ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Sofa className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center p-1 rounded-full bg-[#0d0b1a]/80 backdrop-blur-xl border border-white/15 shadow-xl gap-0.5">
            {[
              { id: "day" as const, icon: Sun, title: "Ban Ngày" },
              { id: "sunset" as const, icon: Sunset, title: "Hoàng Hôn" },
              { id: "night" as const, icon: Moon, title: "Ban Đêm" },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTimeOfDay(t.id)}
                  title={t.title}
                  className={`p-2 rounded-full transition ${
                    timeOfDay === t.id
                      ? "bg-amber-500/25 text-amber-300 border border-amber-400/40"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          {viewMode === "interior" && (couple?.houseLevel || 1) >= 3 && (
            <div
              className="flex items-center p-1 rounded-full bg-[#0d0b1a]/80 backdrop-blur-xl border border-white/15 shadow-xl gap-0.5"
              title="Chuyển Tầng"
            >
              <Layers className="w-3.5 h-3.5 text-amber-300 ml-2 mr-1" />
              {[1, 2, ...((couple?.houseLevel || 1) >= 4 ? [3] : [])].map((fl) => (
                <button
                  key={fl}
                  onClick={() => {
                    soundEngine.playPop();
                    setInspectedDecor(null);
                    setCurrentFloor(fl);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                    currentFloor === fl
                      ? "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  T{fl}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Floating Furniture Inspector & Upgrade Popover */}
        {inspectedDecor && !placingDecor && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-slate-900/95 border border-white/20 backdrop-blur-xl shadow-2xl">
            <img
              src={inspectedDecor.item.assetUrl}
              alt={inspectedDecor.item.name}
              className="w-10 h-10 object-contain rounded-lg bg-white/5 p-1"
            />
            <div className="min-w-0 pr-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-white truncate max-w-[170px]">
                  {inspectedDecor.item.name}
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  Tier {inspectedDecor.item.tier ?? 1}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Chọn nâng cấp để thay thế tự động tại chỗ
              </p>
            </div>
            <button
              onClick={() => {
                setUpgradeTarget(inspectedDecor);
                setInspectedDecor(null);
                setIsShopOpen(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 text-[11px] font-bold shadow transition"
            >
              <ArrowUpCircle className="w-3.5 h-3.5" /> Nâng cấp
            </button>
            <button
              onClick={() => {
                setPlacingDecor(inspectedDecor);
                setInspectedDecor(null);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-sky-500/30 text-sky-200 text-[11px] font-semibold transition"
            >
              <Move className="w-3.5 h-3.5" /> Dời &amp; Xoay
            </button>
            <button
              onClick={() => {
                const id = inspectedDecor.id;
                setInspectedDecor(null);
                handleUnplaceDecor(id);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 text-rose-200 text-[11px] font-semibold transition"
              title="Cất về kho"
            >
              <Archive className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setInspectedDecor(null)}
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Active Decor Placement Mode Banner with Horizontal/Vertical Rotation */}
        {placingDecor && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-900/90 border border-emerald-400/60 backdrop-blur-md shadow-2xl">
            <MapPin className="w-4 h-4 text-emerald-400 animate-bounce shrink-0" />
            <span className="text-xs font-semibold text-emerald-100 whitespace-nowrap">
              {placingDecor.item.name}
            </span>
            <button
              onClick={() => handleRotatePlacingDecor("horizontal")}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-sky-500/30 text-[11px] font-semibold text-sky-200 transition"
              title="Xoay Ngang (Phím R)"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" /> Xoay Ngang
            </button>
            <button
              onClick={() => handleRotatePlacingDecor("vertical")}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-violet-500/30 text-[11px] font-semibold text-violet-200 transition"
              title="Xoay Dọc"
            >
              <FlipVertical2 className="w-3.5 h-3.5" /> Xoay Dọc
            </button>
            <button
              onClick={() => setPlacingDecor(null)}
              className="p-1 rounded-full bg-white/10 hover:bg-rose-500/35 text-slate-200 transition"
              title="Hủy (Esc)"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Collapsible Right HUD Drawer */}
        <RightHudDrawer
          isOpen={isDrawerOpen}
          onToggle={() => setIsDrawerOpen((prev) => !prev)}
          initialTab={drawerTab}
          quests={quests}
          questLoading={questLoading}
          questError={questError}
          onCompleteQuest={handleCompleteQuest}
          onOpenCreateQuest={() => setIsCreateQuestOpen(true)}
          notes={notes}
          coupleId={couple?.id || 1}
          userId={currentUser?.id || 1}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
          learnings={learnings}
          onAddLearning={handleAddLearning}
        />

        {/* Bottom Floating Dock */}
        <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-3 pointer-events-none">
          {/* Bottom-Left: Circular Pet Avatar + Compass Quest Icon */}
          <div className="pointer-events-auto flex items-center gap-2.5">
            <PetCard pet={pet} onFeed={handleFeedPet} onDrink={handleDrinkPet} />

            <button
              onClick={() => {
                setDrawerTab("quests");
                setIsDrawerOpen((prev) => (drawerTab === "quests" ? !prev : true));
              }}
              title={`Hành Trình Nhiệm Vụ (${pendingQuestsCount} đang chờ)`}
              className="relative w-12 h-12 rounded-full bg-[#131026]/85 hover:bg-[#1e1a3a] backdrop-blur-xl border border-pink-400/40 shadow-2xl flex items-center justify-center text-pink-300 transition-transform hover:scale-105 active:scale-95"
            >
              <Compass className="w-5 h-5" />
              {pendingQuestsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                  {pendingQuestsCount}
                </span>
              )}
            </button>
          </div>

          {/* Bottom-Center: Floating Speech Bubble Chat Input */}
          <div className="pointer-events-auto flex-1 max-w-lg mx-auto">
            <ChatBubbleInput onSendMessage={handleLocalChat} />
          </div>

          {/* Bottom-Right: Minimalist Icon-Only Camera Zoom */}
          <div className="pointer-events-auto hidden sm:flex items-center gap-1 p-1 rounded-full bg-[#0d0b1a]/80 backdrop-blur-md border border-white/15 shadow-xl">
            <button
              onClick={() => phaserRef.current?.adjustZoom(0.15)}
              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition"
              title="Phóng to"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => phaserRef.current?.adjustZoom(-0.15)}
              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition"
              title="Thu nhỏ"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => phaserRef.current?.resetCamera()}
              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition"
              title="Đặt lại góc nhìn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ShopModal
        isOpen={isShopOpen}
        onClose={() => {
          setIsShopOpen(false);
          setUpgradeTarget(null);
        }}
        items={shopItems}
        inventory={inventory}
        coupleGold={couple?.coupleGold || 0}
        personalGold={currentUser?.personalGold || 0}
        coupleId={couple?.id || 1}
        userId={currentUser?.id || 1}
        onPurchase={handlePurchase}
        onOpenInventory={() => setIsInventoryOpen(true)}
        upgradeTarget={upgradeTarget}
        onClearUpgradeTarget={() => setUpgradeTarget(null)}
      />

      <InventoryModal
        isOpen={isInventoryOpen}
        onClose={() => setIsInventoryOpen(false)}
        inventory={inventory}
        couple={couple}
        currentUser={currentUser}
        onEquipItem={handleEquipItem}
        onStartPlaceDecor={handleStartPlaceDecor}
        onUnplaceDecor={handleUnplaceDecor}
        onOpenShop={() => setIsShopOpen(true)}
      />

      <CharacterStatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        users={users}
        items={shopItems}
      />

      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
        personalGold={currentUser?.personalGold || 0}
        onDeposit={handleDeposit}
      />

      <CreateQuestModal
        isOpen={isCreateQuestOpen}
        onClose={() => setIsCreateQuestOpen(false)}
        coupleId={couple?.id || 1}
        assigneeId={currentUser?.id || 1}
        onCreate={handleCreateQuest}
      />
    </div>
  );
}
