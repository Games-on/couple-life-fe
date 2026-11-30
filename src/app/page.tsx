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
        houseLevel: 1,
        activeCarId: null,
        streakDays: 3,
      });
      setCurrentUser({
        id: 1,
        coupleId: 1,
        username: "Alex",
        personalGold: 150,
        level: 1,
        strExp: 50,
        intExp: 80,
        weaExp: 40,
        chaExp: 30,
        equippedOutfitId: null,
      });
      setPartnerUser({
        id: 2,
        coupleId: 1,
        username: "Sam",
        personalGold: 120,
        level: 1,
        strExp: 40,
        intExp: 90,
        weaExp: 60,
        chaExp: 50,
        equippedOutfitId: null,
      });
      setPet({
        id: 1,
        coupleId: 1,
        name: "Bé Rồng Lửa",
        stage: "EGG",
        hunger: 100,
        streakProgress: 3,
        isHatched: false,
      });
    } finally {
      setQuestLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Complete Quest
  const handleCompleteQuest = async (questId: number) => {
    try {
      const res = await questService.completeQuest(questId);
      setQuests((prev) =>
        prev.map((q) => (q.id === questId ? res.quest : q))
      );
      setCurrentUser(res.user);
      setCouple(res.couple);

      if (res.coOpBonusAwarded) {
        showNotification("🎉 Tuyệt vời! Cả hai đã hoàn thành 100% nhiệm vụ hôm nay! +20% Quỹ Chung!");
      } else {
        showNotification(`✨ Hoàn thành mục tiêu: +${res.quest.expReward} EXP, +${res.quest.goldReward} Gold!`);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Hoàn thành nhiệm vụ thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Create Quest
  const handleCreateQuest = async (dto: CreateQuestRequest) => {
    try {
      const created = await questService.createQuest(dto);
      setQuests((prev) => [...prev, created]);
      showNotification("🎯 Đã tạo nhiệm vụ mới thành công!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Tạo nhiệm vụ thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Purchase Item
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
      const res = await economyService.depositToCoupleFund(couple.id, {
        userId: currentUser.id,
        amount,
      });
      setCouple((prev) => (prev ? { ...prev, coupleGold: res.coupleGold } : null));
      setCurrentUser((prev) => (prev ? { ...prev, personalGold: res.personalGold } : null));
      showNotification(`💰 Đã nạp thành công ${amount} G vào Quỹ Chung!`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Nạp tiền thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Sticky Notes
  const handleAddNote = async (dto: CreateStickyNoteRequest) => {
    try {
      const created = await stickyNoteService.createNote(dto);
      setNotes((prev) => [created, ...prev]);
      showNotification("📝 Đã dán giấy nhắn lên bàn làm việc!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Tạo ghi chú thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  const handleDeleteNote = async (id: number) => {
    try {
      await stickyNoteService.deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showNotification("🗑️ Đã gỡ giấy nhắn!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Gỡ ghi chú thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Feed Pet
  const handleFeedPet = async () => {
    if (!couple) return;
    try {
      const updated = await petService.feedPet({
        coupleId: couple.id,
        amount: 20,
      });
      setPet(updated);
      showNotification("🍖 Đã cho Bé Rồng ăn no nê!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Cho thú cưng ăn thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Add Daily Learning
  const handleAddLearning = async (dto: CreateDailyLearningRequest) => {
    try {
      const created = await dailyLearningService.createLearning(dto);
      setLearnings((prev) => [created, ...prev]);
      showNotification("📖 Đã lưu bài học vào Sổ Nhật Ký Tri Thức!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Lưu nhật ký thất bại";
      showNotification(`❌ ${message}`);
    }
  };

  // Local movement broadcast
  const handleLocalMove = (x: number, y: number, anim: string) => {
    sendMovement(x, y, anim);
  };

  // Local chat broadcast
  const handleLocalChat = (msg: string, emoji?: string) => {
    sendChat(msg, emoji);
    phaserRef.current?.showSpeechBubble({
      coupleId: couple?.id || 1,
      userId: currentUser?.id || 1,
      username: currentUser?.username || "Alex",
      message: msg,
      emoji,
    });
  };

  // In-Game Proximity Trigger Handlers
  const handleInteractDesk = () => {
    setDrawerTab("notes");
    setIsDrawerOpen(true);
    showNotification("📝 Bạn đang ở Bàn Học: Đã mở Giấy Nhắn & Sổ Tri Thức!");
  };

  const handleInteractPet = () => {
    handleFeedPet();
  };

  const handleInteractGym = () => {
    setDrawerTab("quests");
    setIsDrawerOpen(true);
    showNotification("💪 Bạn đang ở Khu Vực Thể Chất: Hãy hoàn thành bài tập hôm nay!");
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden flex flex-col bg-[#131022]">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1e1b2e]/95 border border-pink-500/70 shadow-2xl px-5 py-2.5 rounded-2xl text-xs text-white font-semibold flex items-center gap-2 animate-bounce">
          {notification}
        </div>
      )}

      {/* Top Glassmorphic HUD Bar */}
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
      />

      {/* Hero Canvas Area (Full Viewport Stage) */}
      <div className="flex-1 w-full h-full relative overflow-hidden">
        <GameContainer
          ref={phaserRef}
          onLocalMove={handleLocalMove}
          onInteractDesk={handleInteractDesk}
          onInteractPet={handleInteractPet}
          onInteractGym={handleInteractGym}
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
