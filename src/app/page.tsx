"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { HeaderBar } from "@/components/ui/HeaderBar";
import { GameContainer } from "@/components/game/GameContainer";
import { PhaserCanvasHandle } from "@/components/game/PhaserCanvas";
import { RightHudDrawer } from "@/components/ui/RightHudDrawer";
import { ChatBubbleInput } from "@/components/ui/ChatBubbleInput";
import { PetCard } from "@/components/ui/PetCard";
import { ShopModal } from "@/components/ui/ShopModal";
import { DepositModal } from "@/components/ui/DepositModal";
import { CreateQuestModal } from "@/components/ui/CreateQuestModal";

import { useRoomSocket } from "@/hooks/useRoomSocket";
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
import { ItemResponse, PurchaseItemRequest } from "@/types/inventory";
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
  const [currentUser, setCurrentUser] = useState<UserResponse | null>(null);
  const [partnerUser, setPartnerUser] = useState<UserResponse | null>(null);
  const [quests, setQuests] = useState<QuestResponse[]>([]);
  const [shopItems, setShopItems] = useState<ItemResponse[]>([]);
  const [notes, setNotes] = useState<StickyNoteResponse[]>([]);
  const [pet, setPet] = useState<PetResponse | null>(null);
  const [learnings, setLearnings] = useState<DailyLearningResponse[]>([]);

  // Visual Progression & Atmosphere States
  const [houseLevel, setHouseLevel] = useState<number>(4); // Default to Tier 4 (Mansion) for stunning visual experience
  const [timeOfDay, setTimeOfDay] = useState<"day" | "sunset" | "night">("sunset");
  const [activeOutfit, setActiveOutfit] = useState<string>("cozy");

  // UI Drawer & Modal States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"quests" | "notes" | "learnings">("quests");
  const [questLoading, setQuestLoading] = useState(true);
  const [questError, setQuestError] = useState<string | null>(null);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isCreateQuestOpen, setIsCreateQuestOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  // WebSocket handlers
  const handlePartnerMovement = useCallback((data: PositionSync) => {
    phaserRef.current?.updatePartnerPosition(data);
  }, []);

  const handlePartnerChat = useCallback((data: ChatMessage) => {
    phaserRef.current?.showSpeechBubble(data);
  }, []);

  const roomId = couple ? String(couple.id) : "1";
  const userId = currentUser ? currentUser.id : 1;
  const username = currentUser ? currentUser.username : "Alex";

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
      if (coupleData.houseLevel && coupleData.houseLevel > 1) {
        setHouseLevel(coupleData.houseLevel);
      }

      const usersData = await userService.getByCoupleId(coupleData.id);
      if (usersData.length > 0) {
        setCurrentUser(usersData[0]);
        setPartnerUser(usersData[1] || null);
      }

      const questsData = await questService.getByCoupleId(coupleData.id);
      setQuests(questsData);

      const itemsData = await inventoryService.getItems();
      setShopItems(itemsData);

      const notesData = await stickyNoteService.getByCoupleId(coupleData.id);
      setNotes(notesData);

      const petData = await petService.getPet(coupleData.id);
      setPet(petData);

      const learningsData = await dailyLearningService.getByCoupleId(coupleData.id);
      setLearnings(learningsData);
    } catch (err) {
      console.error("Failed to load initial data", err);
      setQuestError("Không thể kết nối đến máy chủ Backend (Spring Boot). Đang chạy chế độ dữ liệu mẫu.");

      // Offline fallback
      setCouple({
        id: 1,
        roomName: "our-home",
        coupleGold: 250,
        houseLevel: 4,
        activeCarId: null,
        streakDays: 4,
      });
      setCurrentUser({
        id: 1,
        coupleId: 1,
        username: "Alex",
        role: "ROLE_PLAYER",
        personalGold: 150,
        level: 1,
        strExp: 60,
        intExp: 80,
        weaExp: 40,
        chaExp: 30,
        equippedOutfitId: null,
      });
      setPartnerUser({
        id: 2,
        coupleId: 1,
        username: "Sam",
        role: "ROLE_PLAYER",
        personalGold: 120,
        level: 1,
        strExp: 40,
        intExp: 90,
        weaExp: 70,
        chaExp: 50,
        equippedOutfitId: null,
      });
      setShopItems([
        { id: 1, name: "Nhà Cấp 1: Tổ ấm gỗ khởi đầu", type: "HOUSE", price: 0, assetUrl: "/assets/houses/house_level1.svg", description: "Tổ ấm gỗ mộc mạc" },
        { id: 2, name: "Nhà Cấp 2: Mở rộng sân vườn & Lối đỗ xe", type: "HOUSE", price: 1000, assetUrl: "/assets/houses/house_level2.svg", description: "Sân cỏ và lối đậu xe" },
        { id: 3, name: "Nhà Cấp 3: Biệt thự 2 tầng hiện đại", type: "HOUSE", price: 5000, assetUrl: "/assets/houses/house_level3.svg", description: "Biệt thự có hồ bơi mini" },
        { id: 4, name: "Nhà Cấp 4: Dinh thự 3 tầng hồ bơi & Gara đôi", type: "HOUSE", price: 20000, assetUrl: "/assets/houses/mansion_level4.jpg", description: "Dinh thự sang trọng với hồ bơi vô cực" },
        { id: 5, name: "Hatchback Đỏ đô thị", type: "CAR", price: 500, assetUrl: "/assets/vehicles/car_hatchback_red.svg", description: "Xe nhỏ gọn năng động" },
        { id: 6, name: "SUV Xanh gia đình", type: "CAR", price: 2500, assetUrl: "/assets/vehicles/car_suv_blue.svg", description: "Dòng xe gầm cao bền bỉ" },
        { id: 7, name: "Siêu xe Vàng thể thao", type: "CAR", price: 50000, assetUrl: "/assets/vehicles/car_supercar.svg", description: "Biểu tượng đỉnh cao tài chính" },
      ]);
    } finally {
      setQuestLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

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
      await questService.completeQuest(questId);
      showNotification("🎉 Chúc mừng! Bạn đã hoàn thành nhiệm vụ và nhận thưởng EXP + Vàng!");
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
      showNotification("💌 Đã gửi lời nhắn yêu thương lên bàn làm việc!");
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể gửi lời nhắn";
      showNotification(`❌ ${message}`);
    }
  };

  const handleDeleteNote = async (noteId: number) => {
    try {
      await stickyNoteService.deleteNote(noteId);
      showNotification("🗑️ Đã xóa giấy nhắn");
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể xóa giấy nhắn";
      showNotification(`❌ ${message}`);
    }
  };

  // Feed Pet
  const handleFeedPet = async () => {
    if (!couple) return;
    try {
      const updatedPet = await petService.feedPet({ coupleId: couple.id, amount: 20 });
      setPet(updatedPet);
      showNotification("🥩 Bạn đã cho Bé Rồng ăn no nê! Bé đang rất vui vẻ!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể cho thú cưng ăn";
      showNotification(`❌ ${message}`);
    }
  };

  // Add Daily Learning
  const handleAddLearning = async (dto: CreateDailyLearningRequest) => {
    try {
      await dailyLearningService.createLearning(dto);
      showNotification("📖 Đã lưu lại bài học mới vào Sổ Tri Thức!");
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể lưu bài học";
      showNotification(`❌ ${message}`);
    }
  };

  // Purchase item
  const handlePurchase = async (dto: PurchaseItemRequest) => {
    try {
      await inventoryService.purchaseItem(dto);
      setIsShopOpen(false);
      showNotification("🛍️ Mua thành công! Tài sản mới đã được bài trí vào tổ ấm!");
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Giao dịch thất bại";
      showNotification(`❌ ${message}`);
    }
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
      showNotification(`💰 Đã chuyển ${amount.toLocaleString()} G vào Quỹ chung của hai bạn!`);
      loadInitialData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Nạp quỹ thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Hotspot interaction handlers
  const handleInteractDesk = () => {
    setDrawerTab("notes");
    setIsDrawerOpen(true);
    showNotification("📝 Bạn đang ở Bàn Học: Đang mở Giấy Nhắn & Sổ Tri Thức!");
  };

  const handleInteractPet = () => {
    handleFeedPet();
  };

  const handleInteractGym = () => {
    setDrawerTab("quests");
    setIsDrawerOpen(true);
    showNotification("💪 Khu vực Thể Chất: Hãy hoàn thành nhiệm vụ rèn luyện hôm nay!");
  };

  const handleInteractFountain = () => {
    showNotification("⛲ Đài Phun Nước Ước Nguyện: Chúc tình yêu của hai bạn luôn ngập tràn hạnh phúc!");
  };

  const handleInteractPool = () => {
    showNotification("🏊 Hồ Bơi Vô Cực: Làn nước trong vắt và ánh nắng lung linh cho buổi chiều thư thái!");
  };

  const handleInteractGarage = () => {
    setIsShopOpen(true);
    showNotification("🏎️ Gara Xe Đôi: Mở Cửa Hàng để nâng cấp và ngắm nhìn bộ sưu tập xe!");
  };

  return (
    <div className="w-screen h-screen overflow-hidden flex flex-col bg-[#0f0c1b] text-slate-100 font-sans select-none relative">
      {/* Toast Notification */}
      {notification && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-600/95 to-purple-600/95 text-white font-semibold text-xs shadow-2xl backdrop-blur-md border border-white/20 animate-bounce">
          {notification}
        </div>
      )}

      {/* Top Glassmorphic Navigation Header Bar */}
      <HeaderBar
        couple={couple}
        currentUser={currentUser}
        partnerUser={partnerUser}
        onSwitchUser={(user) => {
          setPartnerUser(currentUser);
          setCurrentUser(user);
          showNotification(`Đã chuyển sang điều khiển: ${user.username}`);
        }}
        onOpenShop={() => setIsShopOpen(true)}
        onOpenDeposit={() => setIsDepositOpen(true)}
        isWsConnected={isConnected}
        houseLevel={houseLevel}
        onSelectHouseLevel={(lvl) => {
          setHouseLevel(lvl);
          phaserRef.current?.setHouseLevel(lvl);
          showNotification(`Đã chuyển sang không gian: Cấp ${lvl}`);
        }}
        timeOfDay={timeOfDay}
        onSelectTimeOfDay={(t) => {
          setTimeOfDay(t);
          phaserRef.current?.setTimeOfDay(t);
        }}
        currentOutfit={activeOutfit}
        onSelectOutfit={(outfit) => {
          setActiveOutfit(outfit);
          phaserRef.current?.setOutfits(outfit, outfit);
          showNotification(`Đã đổi trang phục: ${outfit.toUpperCase()}`);
        }}
      />

      {/* Hero Canvas Area (Full Viewport Stage) */}
      <div className="flex-1 w-full h-full relative overflow-hidden">
        <GameContainer
          ref={phaserRef}
          houseLevel={houseLevel}
          p1Outfit={activeOutfit}
          p2Outfit={activeOutfit}
          timeOfDay={timeOfDay}
          onLocalMove={handleLocalMove}
          onInteractDesk={handleInteractDesk}
          onInteractPet={handleInteractPet}
          onInteractGym={handleInteractGym}
          onInteractFountain={handleInteractFountain}
          onInteractPool={handleInteractPool}
          onInteractGarage={handleInteractGarage}
        />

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

        {/* Bottom Floating Bar */}
        <div className="absolute bottom-5 left-5 right-5 z-20 flex flex-wrap items-center justify-between gap-4 pointer-events-none">
          {/* Bottom-Left: Floating Mini Pet Widget */}
          <div className="pointer-events-auto">
            <PetCard pet={pet} onFeed={handleFeedPet} />
          </div>

          {/* Bottom-Center: Floating Speech Bubble Chat Input */}
          <div className="pointer-events-auto flex-1 max-w-lg mx-auto">
            <ChatBubbleInput onSendMessage={handleLocalChat} />
          </div>

          {/* Bottom-Right: Keyboard Controls Hint */}
          <div className="pointer-events-auto hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/80 backdrop-blur-md border border-white/10 text-xs text-slate-300 shadow-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Phím Mũi tên / WASD hoặc Click sàn</span>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ShopModal
        isOpen={isShopOpen}
        onClose={() => setIsShopOpen(false)}
        items={shopItems}
        coupleGold={couple?.coupleGold || 0}
        personalGold={currentUser?.personalGold || 0}
        coupleId={couple?.id || 1}
        userId={currentUser?.id || 1}
        onPurchase={handlePurchase}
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
