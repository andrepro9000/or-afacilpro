'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { 
  Plus, 
  Trash2, 
  FileImage, 
  MessageCircle, 
  Mail, 
  Eraser, 
  ClipboardList, 
  Receipt,
  Download,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as htmlToImage from 'html-to-image';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';

const LOGO_URL = "https://speed.siasitecriative.com.br/wp-content/uploads/2025/08/LOGO-ANDRE-EDUARDO.png";
const PROXY_LOGO_URL = `https://api.allorigins.win/raw?url=${encodeURIComponent(LOGO_URL)}`;

interface QuoteItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export default function OrcaFacilPro() {
  // Quote State
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [quoteData, setQuoteData] = useState({
    clientName: '',
    clientDoc: '',
    clientAddress: '',
    clientWhatsapp: '',
  });
  const [newItem, setNewItem] = useState({ name: '', quantity: 1, price: 0 });

  // Receipt State
  const [receiptData, setReceiptData] = useState({
    receivedFrom: '',
    doc: '',
    amount: '',
    reference: '',
    observations: '',
    whatsapp: '',
  });

  const renderAreaRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState('orcamento');

  const addQuoteItem = () => {
    if (newItem.name && newItem.price > 0) {
      setQuoteItems([
        ...quoteItems,
        { ...newItem, id: crypto.randomUUID() }
      ]);
      setNewItem({ name: '', quantity: 1, price: 0 });
    }
  };

  const removeQuoteItem = (id: string) => {
    setQuoteItems(quoteItems.filter(item => item.id !== id));
  };

  const calculateTotal = () => {
    return quoteItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const generateImage = async (type: 'orcamento' | 'recibo') => {
    if (!renderAreaRef.current) return;

    try {
      // Small delay to ensure all elements are rendered
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const dataUrl = await htmlToImage.toPng(renderAreaRef.current, {
        backgroundColor: '#ffffff',
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `${type}-${new Date().getTime()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Error generating image:', error);
      alert('Erro ao gerar imagem. Se o erro persistir, verifique se o logotipo está carregando corretamente.');
    }
  };

  const sendWhatsApp = (type: 'orcamento' | 'recibo') => {
    let num = '';
    let msg = '';

    if (type === 'orcamento') {
      num = quoteData.clientWhatsapp.replace(/\D/g, '');
      if (!num) return alert('Digite o WhatsApp do cliente!');

      msg = `*◈ ORÇAMENTO - ORÇAFÁCIL PRO ◈*\n\n`;
      msg += `*CLIENTE:* ${quoteData.clientName || 'Não informado'}\n`;
      if (quoteData.clientDoc) msg += `*DOC:* ${quoteData.clientDoc}\n`;
      msg += `\n*◈ ITENS:*\n\n`;
      
      quoteItems.forEach(item => {
        msg += `*${item.name}*\n${item.quantity}x ${formatCurrency(item.price)} = ${formatCurrency(item.price * item.quantity)}\n\n`;
      });

      msg += `-------------------------------------------\n`;
      msg += `*◈ TOTAL: ${formatCurrency(calculateTotal())}*\n`;
      msg += `-------------------------------------------\n\n`;
      msg += `*◈ OBSERVAÇÕES:*\n`;
      msg += `◈ Orçamento válido por 24 horas.\n`;
      msg += `◈ Condições de pagamento aplicadas.\n\n`;
      msg += `*◈ PAGAMENTO VIA PIX*\n`;
      msg += `◈ _socialgururj@gmail.com_\n`;
      msg += `◈ André Eduardo B Alonso\n`;
      msg += `◈ Banco Inter\n\n`;
      msg += `◈ Envie o comprovante para confirmar!`;
    } else {
      num = receiptData.whatsapp.replace(/\D/g, '');
      if (!num) return alert('Digite o WhatsApp do cliente!');

      const amount = parseFloat(receiptData.amount || '0');
      msg = `*◈ RECIBO DE PAGAMENTO ◈*\n\n`;
      msg += `*VALOR:* ${formatCurrency(amount)}\n`;
      msg += `*RECEBEMOS DE:* ${receiptData.receivedFrom}\n`;
      msg += `*REFERENTE A:* ${receiptData.reference}\n`;
      msg += `*STATUS:* ✅ PAGO\n\n`;
      msg += `◈ Obrigado pela preferência!`;
    }

    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const resetAll = () => {
    if (activeTab === 'orcamento') {
      setQuoteItems([]);
      setQuoteData({ clientName: '', clientDoc: '', clientAddress: '', clientWhatsapp: '' });
    } else {
      setReceiptData({ receivedFrom: '', doc: '', amount: '', reference: '', observations: '', whatsapp: '' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 py-8 px-4 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <div className="relative w-48 h-16 mb-4">
            <Image 
              src={LOGO_URL} 
              alt="Logo" 
              fill 
              className="object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Orça<span className="text-indigo-600">Fácil</span> Pro
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">Sistema Profissional de Orçamentos e Recibos</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 pb-24">
        <Tabs defaultValue="orcamento" onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1 bg-slate-200/50 rounded-xl">
            <TabsTrigger value="orcamento" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm font-bold flex items-center gap-2">
              <ClipboardList className="w-4 h-4" /> Orçamentos
            </TabsTrigger>
            <TabsTrigger value="recibo" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm font-bold flex items-center gap-2">
              <Receipt className="w-4 h-4" /> Recibos
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <TabsContent value="orcamento" key="orcamento">
              <motion.div
                key="orcamento-motion"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="border-slate-200 shadow-xl shadow-indigo-500/5 overflow-hidden rounded-2xl">
                  <CardHeader className="bg-white border-b border-slate-100">
                    <CardTitle className="text-xl font-bold text-slate-800">Dados do Orçamento</CardTitle>
                    <CardDescription>Preencha as informações do cliente e os serviços prestados.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    {/* Client Info Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="clientName">Nome do Cliente</Label>
                        <Input 
                          id="clientName" 
                          placeholder="Ex: João Silva" 
                          value={quoteData.clientName}
                          onChange={(e) => setQuoteData({...quoteData, clientName: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="clientDoc">CPF ou CNPJ</Label>
                        <Input 
                          id="clientDoc" 
                          placeholder="000.000.000-00" 
                          value={quoteData.clientDoc}
                          onChange={(e) => setQuoteData({...quoteData, clientDoc: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="clientAddress">Endereço</Label>
                        <Input 
                          id="clientAddress" 
                          placeholder="Rua, Número, Bairro, Cidade" 
                          value={quoteData.clientAddress}
                          onChange={(e) => setQuoteData({...quoteData, clientAddress: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="clientWhatsapp">WhatsApp do Cliente</Label>
                        <Input 
                          id="clientWhatsapp" 
                          placeholder="Ex: 21999999999" 
                          value={quoteData.clientWhatsapp}
                          onChange={(e) => setQuoteData({...quoteData, clientWhatsapp: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    <Separator className="bg-slate-100" />

                    {/* Items Section */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Adicionar Serviços</h3>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="md:col-span-6 space-y-1.5">
                          <Label className="text-[10px] font-bold text-slate-500 uppercase">Serviço/Produto</Label>
                          <Input 
                            placeholder="Descrição do serviço" 
                            value={newItem.name}
                            onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                            className="bg-white"
                          />
                        </div>
                        <div className="md:col-span-2 space-y-1.5">
                          <Label className="text-[10px] font-bold text-slate-500 uppercase">Qtd</Label>
                          <Input 
                            type="number" 
                            value={newItem.quantity}
                            onChange={(e) => setNewItem({...newItem, quantity: parseInt(e.target.value) || 1})}
                            className="bg-white text-center"
                          />
                        </div>
                        <div className="md:col-span-3 space-y-1.5">
                          <Label className="text-[10px] font-bold text-slate-500 uppercase">Preço (R$)</Label>
                          <Input 
                            type="number" 
                            placeholder="0,00"
                            value={newItem.price || ''}
                            onChange={(e) => setNewItem({...newItem, price: parseFloat(e.target.value) || 0})}
                            className="bg-white"
                          />
                        </div>
                        <div className="md:col-span-1">
                          <Button onClick={addQuoteItem} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg">
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Items List */}
                      {quoteItems.length > 0 && (
                        <div className="border rounded-xl overflow-hidden border-slate-200">
                          <Table>
                            <TableHeader className="bg-slate-50">
                              <TableRow>
                                <TableHead>Descrição</TableHead>
                                <TableHead className="text-center w-20">Qtd</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                                <TableHead className="w-10"></TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {quoteItems.map((item) => (
                                <TableRow key={item.id}>
                                  <TableCell className="font-medium">{item.name}</TableCell>
                                  <TableCell className="text-center">{item.quantity}</TableCell>
                                  <TableCell className="text-right font-bold text-indigo-600">
                                    {formatCurrency(item.price * item.quantity)}
                                  </TableCell>
                                  <TableCell>
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      onClick={() => removeQuoteItem(item.id)}
                                      className="text-slate-400 hover:text-red-500 transition-colors"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                      <span className="text-lg font-medium text-slate-600">Valor Total:</span>
                      <span className="text-3xl font-black text-indigo-600">{formatCurrency(calculateTotal())}</span>
                    </div>
                  </CardContent>
                  <CardFooter className="bg-slate-50 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border-t border-slate-200">
                    <Button onClick={() => generateImage('orcamento')} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 rounded-xl shadow-lg shadow-indigo-200">
                      <FileImage className="w-4 h-4 mr-2" /> Gerar Imagem
                    </Button>
                    <Button onClick={() => sendWhatsApp('orcamento')} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold h-12 rounded-xl shadow-lg shadow-emerald-200">
                      <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp
                    </Button>
                    <Button variant="outline" className="border-slate-300 text-slate-600 font-bold h-12 rounded-xl bg-white">
                      <Mail className="w-4 h-4 mr-2" /> Outlook
                    </Button>
                    <Button onClick={resetAll} variant="ghost" className="text-slate-500 font-bold h-12 rounded-xl hover:bg-slate-200">
                      <Eraser className="w-4 h-4 mr-2" /> Limpar
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            </TabsContent>

            <TabsContent value="recibo" key="recibo">
              <motion.div
                key="recibo-motion"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="border-slate-200 shadow-xl shadow-emerald-500/5 overflow-hidden rounded-2xl">
                  <CardHeader className="bg-white border-b border-slate-100">
                    <CardTitle className="text-xl font-bold text-slate-800">Dados do Recibo</CardTitle>
                    <CardDescription>Gere um recibo de pagamento instantâneo.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="recN">Recebemos de...</Label>
                        <Input 
                          id="recN" 
                          placeholder="Nome completo do pagador" 
                          value={receiptData.receivedFrom}
                          onChange={(e) => setReceiptData({...receiptData, receivedFrom: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="recD">CPF ou CNPJ</Label>
                        <Input 
                          id="recD" 
                          placeholder="000.000.000-00" 
                          value={receiptData.doc}
                          onChange={(e) => setReceiptData({...receiptData, doc: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="recV">Valor (R$)</Label>
                        <Input 
                          id="recV" 
                          type="number"
                          placeholder="0,00" 
                          value={receiptData.amount}
                          onChange={(e) => setReceiptData({...receiptData, amount: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-emerald-500 text-emerald-600 font-bold text-lg"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="recR">Referente a...</Label>
                        <Input 
                          id="recR" 
                          placeholder="Descrição do serviço ou produto" 
                          value={receiptData.reference}
                          onChange={(e) => setReceiptData({...receiptData, reference: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="recO">Observações (Opcional)</Label>
                        <Input 
                          id="recO" 
                          placeholder="Informações adicionais" 
                          value={receiptData.observations}
                          onChange={(e) => setReceiptData({...receiptData, observations: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="recWhatsapp">WhatsApp do Cliente</Label>
                        <Input 
                          id="recWhatsapp" 
                          placeholder="Ex: 21999999999" 
                          value={receiptData.whatsapp}
                          onChange={(e) => setReceiptData({...receiptData, whatsapp: e.target.value})}
                          className="rounded-lg border-slate-200 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="bg-slate-50 p-6 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200">
                    <Button onClick={() => generateImage('recibo')} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 rounded-xl shadow-lg shadow-indigo-200">
                      <FileImage className="w-4 h-4 mr-2" /> Gerar Imagem
                    </Button>
                    <Button onClick={() => sendWhatsApp('recibo')} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold h-12 rounded-xl shadow-lg shadow-emerald-200">
                      <MessageCircle className="w-4 h-4 mr-2" /> Enviar WhatsApp
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            </TabsContent>
          </AnimatePresence>
        </Tabs>
      </main>

      {/* Hidden Render Area for Image Generation */}
      <div className="fixed -left-[5000px] top-0">
        <div 
          ref={renderAreaRef}
          className="w-[750px] bg-white p-12 font-sans relative"
          style={{ color: '#1e293b' }}
        >
          {activeTab === 'orcamento' ? (
            <div className="space-y-8">
              {/* Quote Header */}
              <div className="flex justify-between items-end border-b-2 border-indigo-600 pb-6">
                <div className="relative w-48 h-12">
                  <img 
                    src={PROXY_LOGO_URL} 
                    alt="Logo" 
                    className="h-full object-contain object-left"
                    crossOrigin="anonymous"
                  />
                </div>
                <div className="text-right">
                  <h2 className="text-3xl font-black text-indigo-600 m-0 leading-none">ORÇAMENTO</h2>
                  <p className="text-xs text-slate-400 mt-2 font-bold">Data: {new Date().toLocaleDateString('pt-BR')}</p>
                </div>
              </div>

              {/* Client Info */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Dados do Cliente</p>
                <h3 className="text-xl font-bold text-slate-900">{quoteData.clientName || 'Cliente'}</h3>
                {quoteData.clientDoc && <p className="text-sm text-slate-600 font-medium">CPF/CNPJ: {quoteData.clientDoc}</p>}
                {quoteData.clientAddress && <p className="text-sm text-slate-600 font-medium">{quoteData.clientAddress}</p>}
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="text-left py-3 px-4 text-[11px] font-black text-slate-500 uppercase tracking-wider">Descrição do Serviço</th>
                      <th className="text-center py-3 px-4 text-[11px] font-black text-slate-500 uppercase tracking-wider w-24">Qtd</th>
                      <th className="text-right py-3 px-4 text-[11px] font-black text-slate-500 uppercase tracking-wider w-32">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quoteItems.map((item) => (
                      <tr key={item.id} className="border-t border-slate-100">
                        <td className="py-4 px-4 text-sm font-bold text-slate-800">{item.name}</td>
                        <td className="py-4 px-4 text-sm text-center font-medium text-slate-600">{item.quantity}</td>
                        <td className="py-4 px-4 text-sm text-right font-black text-indigo-600">{formatCurrency(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Total */}
              <div className="flex justify-end items-center gap-4">
                <span className="text-lg font-bold text-slate-500">VALOR TOTAL:</span>
                <span className="text-4xl font-black text-indigo-600">{formatCurrency(calculateTotal())}</span>
              </div>

              {/* Conditions */}
              <div className="space-y-2">
                <div className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3" /> Orçamento válido por 24 horas.
                </div>
                <div className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3" /> Condições de pagamento já aplicadas.
                </div>
                <div className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3" /> Valores podem ser ajustados conforme escopo detalhado.
                </div>
              </div>

              {/* PIX Info */}
              <div className="border-2 border-dashed border-indigo-400 rounded-2xl p-6 bg-indigo-50/50">
                <h4 className="text-indigo-700 font-black text-sm uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Download className="w-4 h-4" /> Pagamento via PIX
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Chave PIX</p>
                    <p className="font-bold text-slate-800">socialgururj@gmail.com</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Banco</p>
                    <p className="font-bold text-slate-800">Inter</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Nome do Beneficiário</p>
                    <p className="font-bold text-slate-800">André Eduardo B Alonso</p>
                  </div>
                </div>
                <p className="mt-4 text-indigo-600 font-black text-xs text-center border-t border-indigo-100 pt-4">
                  PARA FECHAR, EFETUE O PAGAMENTO E ENVIE O COMPROVANTE!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-8 relative overflow-hidden">
              {/* Paid Stamp */}
              <div className="absolute top-10 right-10 border-8 border-emerald-500 text-emerald-500 px-8 py-2 rounded-2xl font-black text-6xl rotate-12 opacity-20 select-none">
                PAGO
              </div>

              {/* Receipt Header */}
              <div className="flex justify-between items-center border-b-2 border-emerald-500 pb-6">
                <div className="relative w-48 h-12">
                  <img 
                    src={PROXY_LOGO_URL} 
                    alt="Logo" 
                    className="h-full object-contain object-left"
                    crossOrigin="anonymous"
                  />
                </div>
                <div className="text-right">
                  <h2 className="text-3xl font-black text-emerald-600 m-0 leading-none">RECIBO</h2>
                  <p className="text-xs text-slate-400 mt-2 font-bold">Data: {new Date().toLocaleDateString('pt-BR')}</p>
                </div>
              </div>

              <div className="text-center py-4">
                <h3 className="text-2xl font-black text-slate-800 uppercase tracking-widest">Recibo de Pagamento</h3>
              </div>

              {/* Amount Card */}
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-3xl p-8 text-center">
                <p className="text-emerald-600 text-xs font-black uppercase tracking-widest mb-2">Valor Recebido</p>
                <p className="text-6xl font-black text-emerald-600">
                  {formatCurrency(parseFloat(receiptData.amount || '0'))}
                </p>
              </div>

              {/* Receipt Details */}
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Recebemos de</p>
                  <p className="text-xl font-bold text-slate-900">{receiptData.receivedFrom || 'Não informado'}</p>
                  {receiptData.doc && <p className="text-sm text-slate-500 font-medium">Documento: {receiptData.doc}</p>}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Referente a</p>
                  <p className="text-lg font-bold text-slate-800">{receiptData.reference || 'Não informado'}</p>
                </div>

                {receiptData.observations && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Observações</p>
                    <p className="text-sm font-medium text-slate-700">{receiptData.observations}</p>
                  </div>
                )}
              </div>

              <div className="text-center pt-12">
                <div className="w-64 h-px bg-slate-300 mx-auto mb-2"></div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Assinatura Digital OrçaFácil Pro</p>
                <p className="text-[10px] text-slate-300 mt-4">Emitido em {new Date().toLocaleString('pt-BR')}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
