# A4-Speisekarte der Sichelschmiede: Inhalt wie die gedruckte Hauskarte (Stand 07/2026)
# plus Herbst- und Wildkarte, neues Layout, QR-Code zur digitalen Karte in 15 Sprachen.
# Erzeugt speisekarte-a4.html; das PDF macht Chrome daraus (siehe build.sh).
import html
from pathlib import Path

import segno

HERE = Path(__file__).parent
FONTS = (HERE.parent / 'public' / 'fonts').as_uri()
URL = 'https://breisgau-digital.de/m/sichelschmiede'
LANGS = ['Deutsch', 'English', 'Français', 'Español', 'Italiano', 'Ελληνικά', 'Русский', 'Türkçe',
         'Kurdî', 'العربية', 'فارسی', 'اردو', 'हिन्दी', '中文', '한국어']

e = html.escape


def qr_svg(scale):
    q = segno.make(URL, error='m')
    n = q.symbol_size(border=0)[0]
    return q.svg_inline(scale=1, border=0, dark='#2a1d15', light=None).replace('<svg ', f'<svg viewBox="0 0 {n} {n}" ', 1)


# Ein Eintrag: (Nummer, Name fett, Zusatz normal, Kürzel, Beschreibung, [(Menge, Preis)], zweite Größe (Nummer, Menge, Preis) oder None)
def I(num, name, extra='', marks='', desc='', vol='', price='', alt=None):
    return dict(num=num, name=name, extra=extra, marks=marks, desc=desc, vol=vol, price=price, alt=alt)


def S(title, items, note='', sub=''):
    return dict(title=title, items=items, note=note, sub=sub)


W = '0,25 l'
PAGES = [
    dict(kind='season', title='Unsere Herbstkarte', lead='Als Aperitif empfehlen wir: <b>Lillet „Wild Berry“</b> · 7,50 €', sections=[
        S('', [
            I('400', 'Kürbiscremesuppe', 'mit Kürbiskernöl', desc='hausgemacht', price='8,90', marks='L,V'),
            I('401', 'Tagliatelle mit Kürbisragout', 'und karamellisierten Walnüssen', desc='dazu gemischter Salat', price='20,80', marks='9,A,H,L,M,V,W'),
            I('402', 'Steinpilze „à la crème“', desc='mit Knödel oder Spätzle, dazu gemischter Salat', price='23,90', marks='9,A,E,H,L,V,W'),
            I('403', 'Steinpilze „à la crème“ mit Pute', desc='mit Knödel oder Spätzle, dazu gemischter Salat', price='26,90', marks='9,A,E,H,L,V,W'),
            I('404', 'Steinpilze „à la crème“ mit Schweinemedaillons', desc='Knödel oder Spätzle, dazu gemischter Salat', price='31,90', marks='9,A,E,H,L,V,W'),
            I('405', 'Steinpilze „à la crème“ mit argentinischem Rumpsteak', desc='Knödel oder Spätzle, dazu gemischter Salat', price='37,90', marks='9,A,E,H,L,V,W'),
        ]),
        S('Unsere Weinempfehlung', [
            I('119', 'Weißburgunder und Chardonnay', 'trocken', vol=W, price='7,90', marks='X'),
            I('124', 'Riesling', 'trocken', vol=W, price='6,50', marks='X'),
            I('125', 'Weißburgunder', 'trocken', vol=W, price='6,50', marks='X'),
            I('141', 'Merlot', 'rot', vol=W, price='6,90', marks='X'),
            I('166', 'Neuer Süßer', vol=W, price='3,90', marks='X'),
            I('327', 'Zibärtle', 'nach dem Essen nicht vergessen', vol='2 cl', price='4,90'),
        ], sub='wine'),
    ], close='Wir haben durchgehend warme Küche von 12:00 bis 22:00 Uhr'),
    dict(kind='season', title='Unsere Wildgerichte', sections=[
        S('', [
            I('480', 'Kleiner Feldsalat', 'mit Croutons', price='8,90', marks='9,A,L,V,W'),
            I('481', 'Frischer Feldsalat', 'mit Speck und Croutons', price='16,90', marks='4,5,9,A,L,V,W'),
            I('489', 'Hirschgulasch', 'mit Spätzle und Birnen-Chutney', price='31,90', marks='A,E,H,L,V,X'),
            I('490', 'Gänsekeule', 'mit Orangenjus, Knödel und Rotkraut', price='31,90', marks='A,H,L,V,X'),
        ]),
        S('Unsere Weinempfehlung', [
            I('148', 'Roter Bur', 'Rotwein trocken', desc='Glottertäler Winzer', vol=W, price='6,90', marks='X'),
            I('146', 'Waldulmer', 'Rotwein', vol=W, price='6,90', marks='X'),
            I('124', 'Riesling', 'trocken', vol=W, price='6,50', marks='X'),
            I('142', 'Bordeaux', 'rot', desc='Baron Philippe de Rothschild', vol=W, price='6,90', marks='X'),
            I('327', 'Zibärtle', 'nach dem Essen nicht vergessen', vol='2 cl', price='4,90'),
        ], sub='wine'),
        S('Für kalte Tage', [I('113', 'Glühwein', vol=W, price='3,90', marks='X')]),
    ], close='Wir wünschen unseren Gästen einen guten Appetit', legend=True),
    dict(sections=[
        S('Suppen und Vorspeisen', [
            I('1', 'Tomatencremesuppe', 'mit Käsehaube', '2,3,K,L,V,W', price='7,90'),
            I('2', 'Maultaschensuppe', '', '2,3,4,A,H,V,W', price='8,40'),
            I('3', 'Badisches Schneckenpfännle', '', '2,K,L,V,Z', '½ Dutzend Weinbergschnecken', price='12,90'),
        ]),
        S('Salate', [
            I('10', 'Beilagensalat', '', '9,L,V,W', price='6,90'),
            I('11', 'Großer gemischter Salatteller', '', '2,9,L,V,W', price='14,90'),
            I('13', 'Salat „El Grecco“', '', '2,9,L,V,W', 'mit Schafskäse, Oliven und Peperoni', price='20,90'),
            I('14', 'Salat „California“', '', '2,9,L,V,W', 'mit Putenschnitzel und Kräuterbutter', price='21,90'),
            I('15', 'Salatplatte', 'mit geräuchertem Lachs', '2,9,I,L,V,W', price='21,90'),
            I('16', 'Filet Mignon', '', '2,9,A,L,V,W', 'Schweinefilet auf Toast mit Salaten umlegt', price='22,90'),
        ]),
        S('Hauptgerichte', [
            I('20', 'Gemüse-Kartoffel-Gratin', '', 'H,K,L,V,W', price='16,90'),
            I('22', 'Freiburger Käsespätzle', '', 'A,E,H,L', 'mit Beilagensalat', price='17,90'),
            I('23', 'Schwarzwälder Käsespätzle', '', '4,5,A,E,H,L', 'mit Speck und Beilagensalat', price='18,90'),
            I('24', 'Schwäbische Maultaschen', '', '4,A,H,L,V', 'mit Speck-Zwiebelschmelze und Beilagensalat', price='18,90'),
            I('25', 'Tagliatelle in Sahnesauce', '', '2,A,H,I,L,V,W', 'mit Räucherlachs und Beilagensalat', price='20,90'),
            I('26', 'Grillteller „Sichelschmiede“', 'Rind, Pute, Schwein', 'H,L', 'mit Brägele und Salat', price='29,90'),
        ]),
    ]),
    dict(sections=[
        S('Vom Schwein', [
            I('27', 'Badisches Schäufele', '', '4,5', 'mit Brägele und Salat', price='21,90'),
            I('28', 'Zwei Schweinesteaks', '', 'L,V,W', 'mit Kräuterbutter, Brägele und Salat', price='21,90'),
            I('29', '„Jägerschnitzel“', 'Schweinesteaks', 'A,H,L,V,W', 'natur mit Rahmchampignons, Spätzle und Salat', price='22,90'),
            I('30', 'Spanferkelrollbraten', '', 'J,V,W', 'mit Brägele und Salat', price='21,90'),
            I('31', 'Schweinemedaillons', '', 'A,V,W', 'rosa gebraten auf Cognacrahm, Spätzle und Salat', price='28,90'),
            I('32', '„Ratsherrenteller“', '', 'A,H,J,L,V,W', 'rosa gebratene Schweinemedaillons mit Spätzle und Gemüse', price='25,90'),
        ]),
        S('Von der Pute', [
            I('33', 'Putenrahmschnitzel', '', 'A,H,J,L,V,W', 'mit Spätzle und Salat', price='21,90'),
        ]),
        S('Vom Rind', [
            I('34', 'Ochsenbäckle', '', '4,V,W', 'mit Spätzle und Salat', price='28,90'),
            I('35', 'Zwiebelrostbraten', '', 'V,W', 'mit Brägele und Salat', price='32,90'),
            I('36', 'Argentinisches Rumpsteak', '', 'V,W', 'mit Kräuterbutter, Brägele und Salat', price='30,90'),
            I('37', 'Pfeffersteak „Madagaskar“', '', 'V,W', 'mit Brägele und Salat', price='34,90'),
        ]),
    ]),
    dict(sections=[
        S('Vesper', [
            I('40', 'Portion Oliven', '', '2,4,8,9', price='7,90'),
            I('41', '„Käseschütte“', '', '2,4,9,A,H,L', 'gewürfelter Käse, reichlich garniert, mit Brot', price='13,90'),
            I('42', 'Wurstsalat', '', '2,4,9,A,H,L', 'mit Brot', price='13,90'),
            I('43', 'Elsässer Wurstsalat', '', '2,4,9,A,H,L', 'mit Käse und Brot', price='14,90'),
            I('44', 'Elsässer Münsterkäse', '200 g', '4,A,H,L', 'mit Brot', price='14,90'),
            I('45', 'Bauernwürste', '2 Stück', '4,5,A,H,L,V,W', 'mit Brot', price='13,90'),
            I('46', 'Schwarzwälder Schinkenspeck', '', '4,5,A,H,L,V,W', 'mit Brot', price='13,90'),
        ]),
        S('Beilagen', [
            I('50', 'Portion Gemüse', '', 'V', price='6,50'),
            I('51', 'Portion Brägele', '', 'A,H,L', price='6,50'),
            I('52', 'Portion Spätzle', '', 'A,E,H', price='6,50'),
            I('53', 'Portion Spätzle mit Sauce', '', 'A,E,H', price='7,50'),
        ]),
        S('Dessert', [
            I('60', 'Rote Grütze', 'mit Vanillesoße', '1,2,3,4,6,L', price='6,90'),
            I('61', 'Tiramisu', '', '1,2,3,4,6,A,H,J,K,L,M', price='7,90'),
            I('62', 'Mousse au Chocolat', price='7,90', marks='H,K,L'),
            I('63', 'Stück Apfelkuchen', '', '1,2,4,6,H,J,K,M', price='5,40'),
            I('64', 'Stück Apfelkuchen mit Sahne', '', '1,2,4,6,H,J,K,L,M', price='5,90'),
        ]),
        S('Für unsere kleinen Gäste', [
            I('70', 'Spätzle', 'mit Bratensauce', 'A,E,H', price='7,50'),
            I('71', 'Zwei Maultaschen', '', '4,A,H,L,V', 'mit Salatgarnitur', price='10,90'),
            I('72', 'Käsespätzle', '', 'A,E,H,L', 'mit Salatgarnitur', price='10,90'),
        ]),
    ]),
    dict(sections=[
        S('Warme Getränke', [
            I('100', 'Tasse Kaffee', price='3,60'),
            I('101', 'Kännchen Kaffee', price='6,20'),
            I('102', 'Espresso', price='3,10'),
            I('103', 'Doppelter Espresso', price='5,10'),
            I('104', 'Cappuccino', '', 'L', price='4,60'),
            I('105', 'Milchkaffee', '', 'L', price='4,60'),
            I('106', 'Latte Macchiato', '', 'L', price='4,60'),
            I('107', 'Glas Tee', '', '', 'Pfefferminze, Rooibos, Schwarzer, Grüner, Kamille, Kräuter', price='3,60'),
            I('108', 'Kännchen Tee', price='5,90'),
            I('109', 'Heiße Schokolade', 'mit Sahne', '2,L', price='4,90'),
            I('110', 'Heiße Schokolade', 'ohne Sahne', price='4,60', marks='L'),
            I('111', 'Glas Tee mit Rum', '', '1', vol='2 cl', price='5,70'),
        ]),
    ]),
    dict(sections=[
        S('Offene Weißweine QbA', [
            I('120', 'Müller-Thurgau', '', 'X', 'Privatweingut Hiss, Eichstetten', W, '5,90'),
            I('121', 'Müller-Thurgau', 'trocken', 'X', 'Privatweingut Hiss, Eichstetten', W, '5,90'),
            I('122', 'Gutedel', '', 'X', 'Winzergenossenschaft Wolfenweiler', W, '5,90'),
            I('123', 'Gutedel', 'trocken', 'X', 'Ökologischer Anbau, Weingut Kaufmann, Efringen-Kirchen', W, '5,90'),
            I('124', 'Riesling', 'trocken', 'X', 'Privatweingut Hiss, Eichstetten', W, '6,50'),
            I('125', 'Weißer Burgunder', 'trocken', 'X', 'Privatweingut Hiss, Eichstetten', W, '6,50'),
            I('126', 'Grauer Burgunder', 'trocken', 'X', 'Privatweingut Hiss, Eichstetten', W, '6,50'),
            I('127', 'Silvaner', 'halbtrocken', 'X', 'Winzergenossenschaft Ihringen am Kaiserstuhl', W, '6,50'),
            I('128', 'Ruländer', 'lieblich', 'X', 'Winzergenossenschaft Ihringen am Kaiserstuhl', W, '6,50'),
            I('129', 'Weißweinschorle', 'süß', 'X', vol=W, price='4,30'),
            I('130', 'Weißweinschorle', 'sauer', 'X', vol=W, price='4,30'),
        ]),
        S('Kabinettweine vom Kaiserstuhl', [
            I('131', 'Weißer Burgunder', 'trocken', 'X', 'Winzergenossenschaft Oberbergen', W, '6,90'),
            I('132', 'Grauer Burgunder', 'trocken', 'X', 'Winzergenossenschaft Oberbergen', W, '6,90'),
            I('133', 'Gewürztraminer', 'lieblich', 'X', 'Winzergenossenschaft Ihringen am Kaiserstuhl', W, '6,90'),
            I('134', 'Scheurebe', 'lieblich', 'X', 'Weingut Hiss, Eichstetten', W, '6,90'),
        ]),
    ]),
    dict(sections=[
        S('Offene Rotweine', [
            I('135', 'Eichstetter Herrenbuck', 'Spätburgunder QbA', 'X', 'Privatweingut Hiss, Eichstetten', W, '6,90'),
            I('136', 'Merdinger Attilafelsen', 'Spätburgunder QbA', 'X', 'halbtrocken, Badischer Winzerkeller, Breisach', W, '6,90'),
            I('137', 'Wolfenweiler', 'Spätburgunder QbA, trocken', 'X', 'Winzergenossenschaft Wolfenweiler, Markgräfler Land', W, '6,90'),
            I('138', 'Oberbergener Bassgeige', 'Spätburgunder QbA, trocken', 'X', 'Winzergenossenschaft Oberbergen', W, '6,90'),
            I('139', 'Efringer Ölberg', 'Spätburgunder, trocken', 'X', 'Ökologischer Anbau, WG Kaufmann, Efringen-Kirchen', W, '6,90'),
            I('140', 'Französischer Landwein', 'rot', 'X', 'Weingut Emile Durand, France', W, '5,60'),
            I('141', 'Merlot', 'Pays D.O.C.', 'X', 'Petersbach, France', W, '6,90'),
            I('142', 'Bordeaux', 'A.C. Bollewin', 'X', 'St. Hilaire, Gironde, France', W, '6,90'),
            I('143', 'Hex vom Dasenstein', 'Spätburgunder', 'X', 'Winzergenossenschaft Kappelrodeck, Baden', W, '6,90'),
            I('144', 'Rotweinschorle', 'süß', 'X', vol=W, price='4,30'),
            I('145', 'Rotweinschorle', 'sauer', 'X', vol=W, price='4,30'),
            I('146', 'Waldulmer', 'Spätburgunder', 'X', 'Winzergenossenschaft Waldulm, Baden', W, '6,90'),
            I('147', 'Affentaler', 'Spätburgunder', 'X', 'Winzergenossenschaft Bühl, Baden', W, '6,90'),
            I('148', 'Roter Bur', 'trocken', 'X', vol=W, price='6,90'),
            I('149', 'Roter Bur', 'halbtrocken', 'X', vol=W, price='6,90'),
        ]),
    ]),
    dict(sections=[
        S('Offene Roséweine', [
            I('150', 'Weißherbst', '', 'X', 'Privatweingut Hiss, Eichstetten', W, '6,90'),
            I('151', 'Roter Bur', 'Weißherbst trocken', 'X', vol=W, price='6,90'),
            I('152', 'Roter Bur', 'Weißherbst halbtrocken', 'X', vol=W, price='6,90'),
            I('153', 'Französischer Landwein', 'Rosé', 'X', 'Weingut Emile Durand, France', W, '5,60'),
            I('154', 'Merlot', 'Pays Rosé', 'X', vol=W, price='6,90'),
            I('155', 'Weißherbstschorle', 'süß', 'X', vol=W, price='4,60'),
            I('156', 'Weißherbstschorle', 'sauer', 'X', vol=W, price='4,60'),
            I('157', 'Weißherbst', 'trocken', 'X', 'Ökologischer Anbau, Weingut Kaufmann, Efringen-Kirchen', W, '6,90'),
        ]),
        S('Biere', [
            I('200', 'Ganter Pils', 'vom Fass', 'C', vol='0,3 l', price='3,90', alt=('201', '0,5 l', '5,60')),
            I('202', 'Ganter Naturtrüb', 'vom Fass', 'C', vol='0,3 l', price='3,90', alt=('203', '0,5 l', '5,60')),
            I('204', 'Ganter Hefeweizen', 'vom Fass', 'A,C', vol='0,3 l', price='3,90', alt=('205', '0,5 l', '5,60')),
            I('206', 'Radler', 'süß', '1,C', vol='0,3 l', price='3,90', alt=('207', '0,5 l', '5,60')),
            I('208', 'Radler', 'sauer', '1,C', vol='0,3 l', price='3,90', alt=('209', '0,5 l', '5,60')),
            I('210', 'Weizenradler', 'süß', '1,C', vol='0,3 l', price='3,90', alt=('211', '0,5 l', '5,60')),
            I('212', 'Weizenradler', 'sauer', '1,C', vol='0,3 l', price='3,90', alt=('213', '0,5 l', '5,60')),
            I('214', 'Ganter Kristallweizen', 'aus der Flasche', 'A,C', vol='0,5 l', price='5,60'),
            I('215', 'Weizen Cola', '', '1,11,A,C', vol='0,3 l', price='3,90', alt=('216', '0,5 l', '5,60')),
            I('217', 'Freiburger Pilsner alkoholfrei', 'aus der Flasche', 'C', vol='0,33 l', price='3,90'),
            I('218', 'Ganter Weizen alkoholfrei', 'aus der Flasche', 'A,C', vol='0,5 l', price='5,60'),
        ]),
    ]),
    dict(sections=[
        S('Alkoholfreie Getränke', [
            I('230', 'Bad Dürrheimer', 'Mineralwasser Classic', vol='0,25 l', price='3,50'),
            I('231', 'Bad Dürrheimer', 'Mineralwasser still', vol='0,25 l', price='3,50'),
            I('232', 'Bonaqua Tafelwasser', 'mit Kohlensäure', vol='0,3 l', price='2,80'),
            I('233', 'Bonaqua Tafelwasser', 'mit Kohlensäure', vol='0,5 l', price='4,80'),
            I('234', 'Bad Dürrheimer', 'Mineralwasser still', vol='0,5 l', price='5,50'),
        ] + [
            I(str(n), name, '', marks, vol='0,3 l', price='3,80', alt=(str(n + 1), '0,4 l', big))
            for n, name, marks, big in [
                (235, 'AFRI-Cola', '1,11', '4,40'), (237, 'AFRI-Cola light', '1,6,11', '4,40'), (239, 'Spezi', '1,11', '4,40'),
                (241, 'Bluna Orangenlimo', '1,11', '4,40'), (243, 'Bluna Zitronenlimo', '1,11', '4,40'),
                (245, 'Apfelsaftschorle', '', '4,40'), (247, 'Johannisbeerschorle', '', '4,40'), (249, 'Traubenschorle', '', '4,40'),
                (251, 'Orangenschorle', '', '4,40'), (253, 'Rhabarberschorle', '', '4,40'), (255, 'Apfelsaft', '', '4,90'),
                (257, 'Orangensaft', '', '4,90'), (259, 'Johannisbeernektar', '', '4,90'), (261, 'Traubensaft rot', '', '4,90'),
                (263, 'Rhabarbersaft', '', '4,90'),
            ]
        ] + [
            I('265', 'Schweppes', 'Bitter Lemon', '12', vol='0,2 l', price='4,90'),
            I('266', 'Schweppes', 'Ginger Ale', '12', vol='0,2 l', price='4,90'),
            I('267', 'Schweppes', 'Tonic Water', '12', vol='0,2 l', price='4,90'),
        ]),
    ]),
    dict(sections=[
        S('Aperitif', [
            I('300', 'Gin Tonic', '4 cl Gin', price='7,50', marks='12'),
            I('302', 'Jacky Cola', '4 cl Jack Daniel’s', '1,11', price='7,50'),
            I('303', 'Hugo', vol=W, price='7,50', marks='X'),
            I('304', 'Campari Soda', '', '1,12', vol='4 cl', price='5,30'),
            I('305', 'Campari Orange', '', '1,12', vol='4 cl', price='5,70'),
            I('306', 'Sherry medium dry', vol='5 cl', price='4,50', marks='X'),
            I('307', 'Martini rot', vol='4 cl', price='5,30', marks='1,X'),
            I('308', 'Martini weiß', vol='4 cl', price='5,30', marks='X'),
            I('309', 'Glas Sekt', vol='0,1 l', price='4,20', marks='X'),
            I('310', 'Kir Cassis', 'mit Sekt', vol='0,1 l', price='5,90', marks='X'),
            I('311', 'Kir Pêche', 'mit Sekt', vol='0,1 l', price='5,90', marks='X'),
            I('312', 'Aperol Spritz', '', '1,X', vol=W, price='7,50'),
            I('313', 'Pernod', vol='4 cl', price='5,30', marks='1'),
            I('314', 'Ricard', vol='4 cl', price='5,30', marks='1'),
            I('315', 'Ramazzotti', '', '1', vol='4 cl', price='4,90'),
            I('316', 'Lillet Wild Berry', vol=W, price='7,50', marks='X'),
            I('317', 'Sekt alkoholfrei', vol='0,1 l', price='4,20', marks='X'),
            I('318', 'Hugo alkoholfrei', vol=W, price='7,50', marks='X'),
        ]),
    ]),
    dict(sections=[
        S('Digestif', [
            I(str(n), name, '', marks, vol=vol, price=p) for n, name, marks, vol, p in [
                (320, 'Badischer Obstler', '', '2 cl', '4,20'), (321, 'Hefeschnaps', '', '2 cl', '4,20'),
                (322, 'Topinambur', '', '2 cl', '4,20'), (323, 'Kirschwasser', '', '2 cl', '4,20'),
                (324, 'Williams', '', '2 cl', '4,20'), (325, 'Himbeergeist', '', '2 cl', '4,20'),
                (326, 'Sauerkirsch', '', '2 cl', '4,60'), (327, 'Zibärtle (Wildpflaume)', '', '2 cl', '4,90'),
                (328, 'Mirabelle', '', '2 cl', '4,20'), (329, 'Grappa Julia', '', '2 cl', '4,20'),
                (330, 'Grappa Barolo', '', '2 cl', '5,20'), (331, 'Fernet-Branca', '1', '2 cl', '4,40'),
                (332, 'Jubiläums Aquavit', '', '2 cl', '4,20'), (333, 'Jim Beam', '', '4 cl', '5,90'),
                (334, 'Johnnie Walker', '1', '4 cl', '5,80'), (335, 'Whisky Ballantine’s', '1', '4 cl', '5,70'),
                (336, 'Jägermeister', '1', '2 cl', '3,60'), (337, 'Baileys', '1', '4 cl', '5,30'),
                (338, 'Rum', '1', '2 cl', '3,40'), (339, 'Rémy Martin', '1', '2 cl', '5,60'),
                (340, 'Asbach Uralt', '1', '2 cl', '4,60'), (341, 'Wodka', '', '2 cl', '3,90'),
                (342, 'Wodka', '', '4 cl', '5,90'), (343, 'Gin', '', '2 cl', '3,90'), (344, 'Gin', '', '4 cl', '5,90'),
            ]
        ]),
    ]),
]

LEGEND = ('<p><b>Zusatzstoffe:</b> 1) mit Farbstoff; 2) mit Konservierungsstoff; 3) mit Geschmacksverstärker; 4) mit Antioxidationsmittel; '
          '5) mit Phosphat; 6) mit Süßungsmittel; 7) enthält eine Phenylalaninquelle; 8) geschwärzt; 9) geschwefelt; 10) gewachst; '
          '11) koffeinhaltig; 12) chininhaltig; 13) mit Taurin</p>'
          '<p><b>Allergene:</b> A) glutenhaltiges Getreide Weizen; C) glutenhaltiges Getreide Gerste; E) glutenhaltiges Getreide Dinkel; '
          'G) Krebstiere, -erzeugnisse; H) Eier, -erzeugnisse; I) Fisch, -erzeugnisse; J) Erdnuss, -erzeugnisse; K) Soja, -erzeugnisse; '
          'L) Milch, -erzeugnisse, mit Laktose; M–T) Schalenfrüchte/Nüsse, -erzeugnisse; U) Sesam, -erzeugnisse; V) Sellerie, -erzeugnisse; '
          'W) Senf, -erzeugnisse; X) Sulfit; Y) Lupine, -erzeugnisse; Z) Weichtier, -erzeugnisse</p>'
          '<p>Bei saisonalen Gerichten kann die Rezeptur wechseln. Fragen Sie bei Allergien bitte unser Service-Personal.</p>')


def marks(m):
    return f'<sup>{e(m.replace(",", ", "))}</sup>' if m else ''


def item(it):
    name = f'<b>{e(it["name"])}</b>{marks(it["marks"])}'
    if it['extra']:
        name += f' <span class="x">{e(it["extra"])}</span>'
    desc = f'<span class="d">{e(it["desc"])}</span>' if it['desc'] else ''
    p = lambda v, pr: f'<span class="v">{e(v)}</span><span class="p">{e(pr)} €</span>' if pr else ''
    alt = it['alt']
    two = (f'<span class="pp">{p(it["vol"], it["price"])}</span><span class="pp"><span class="n2">{e(alt[0])}</span>{p(alt[1], alt[2])}</span>'
           if alt else f'<span class="pp">{p(it["vol"], it["price"])}</span>')
    return (f'<li class="{"two" if alt else ""}"><span class="n">{e(it["num"])}</span>'
            f'<span class="t">{name}{desc}</span><span class="dots"></span>{two}</li>')


def head():
    return ('<header class="ph"><span class="hr">Hotel &amp; Restaurant</span><span class="wm">Sichelschmiede</span>'
            '<span class="orn"><i></i>✦<i></i></span></header>')


def foot(n):
    langs = '\u200e · \u200e'.join(f'<bdi>{e(l)}</bdi>' for l in LANGS)
    return (f'<footer class="pf"><div class="qr">{qr_svg(1.3)}</div><div class="ft">'
            '<b>QR-Code scannen: Diese Karte in Ihrer Sprache</b>'
            f'<p class="fl" dir="ltr">{langs}</p>'
            '<p class="fn">Alle Preise in Euro inkl. gesetzlicher Mehrwertsteuer und Service. Änderungen, Fehler und Irrtümer vorbehalten. '
            'Zusatzstoffe und Allergene: Erläuterung auf Seite 2. Stand: 07/2026</p></div>'
            f'<div class="pn">{n}</div></footer>')


def page(p, n):
    secs = ''
    for s in p['sections']:
        h = f'<h2 class="{"sub" if s["sub"] else ""}"><span>{e(s["title"])}</span></h2>' if s['title'] else ''
        secs += f'<section>{h}<ul>{"".join(item(i) for i in s["items"])}</ul></section>'
    season = p.get('kind') == 'season'
    top = f'<h1 class="season">{e(p["title"])}</h1>' if season else ''
    lead = f'<p class="lead">{p["lead"]}</p>' if p.get('lead') else ''
    close = f'<p class="close">{e(p["close"])}</p>' if p.get('close') else ''
    legend = f'<div class="legend">{LEGEND}</div>' if p.get('legend') else ''
    rows = sum(len(s['items']) for s in p['sections'])
    dense = ' dense' if rows > 30 else ''
    return f'<div class="page{" seasonal" if season else ""}{dense}">{head()}<main><div class="fit">{top}{lead}{secs}{close}{legend}</div></main>{foot(n)}</div>'


def cover():
    langs = ''.join(f'<span>{e(l)}</span>' for l in LANGS)
    return (f'<div class="page cover"><div class="cv">'
            '<p class="hr">Hotel &amp; Restaurant</p><p class="wm big">Sichelschmiede</p>'
            '<p class="since">Freiburg im Breisgau · Insel 1</p><p class="orn"><i></i>✦<i></i></p>'
            '<p class="title">Speisekarte</p>'
            f'<div class="qrbox"><div class="qr">{qr_svg(4.2)}</div><div class="qrt"><p class="qh">Die Karte in Ihrer Sprache</p>'
            '<p class="qs">Scannen Sie den Code und wählen Sie Ihre Sprache</p>'
            f'<div class="langs">{langs}</div><p class="url">breisgau-digital.de/m/sichelschmiede</p></div></div>'
            '<p class="kitchen">Durchgehend warme Küche von 12:00 bis 22:00 Uhr</p>'
            f'<div class="legend">{LEGEND}<p>Alle Preise in Euro inkl. gesetzlicher Mehrwertsteuer und Service. '
            'Änderungen, Fehler und Irrtümer vorbehalten. Stand: 07/2026</p></div></div></div>')


CSS = f'''
@font-face{{font-family:'Alegreya';font-weight:400 900;src:url({FONTS}/alegreya-normal-1.woff2)}}
@font-face{{font-family:'Alegreya';font-style:italic;font-weight:400;src:url({FONTS}/alegreya-italic-0.woff2)}}
@font-face{{font-family:'Alegreya Sans';font-weight:400;src:url({FONTS}/alegreya-sans-normal-2.woff2)}}
@font-face{{font-family:'Alegreya Sans';font-weight:500;src:url({FONTS}/alegreya-sans-normal-3.woff2)}}
@font-face{{font-family:'Alegreya Sans';font-weight:700;src:url({FONTS}/alegreya-sans-normal-4.woff2)}}
@font-face{{font-family:'Pirata One';src:url({FONTS}/pirata-one-latin.woff2)}}
@page{{size:A4;margin:0}}
:root{{--ink:#2a1d15;--dim:#6f5a45;--ox:#7a2418;--brass:#a8742f;--line:#cdb48a}}
*{{box-sizing:border-box;margin:0;padding:0}}
html{{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
body{{font-family:'Alegreya',Georgia,serif;color:var(--ink);background:#777}}
.page{{width:210mm;height:297mm;position:relative;overflow:hidden;background:#fffdf8;display:flex;flex-direction:column;
  padding:15mm 17mm 11mm;page-break-after:always;margin:0 auto 6mm}}
.page::before{{content:"";position:absolute;inset:7mm;border:.5pt solid var(--line);pointer-events:none}}
.page::after{{content:"";position:absolute;inset:8.3mm;border:1.4pt solid var(--brass);opacity:.55;pointer-events:none}}
@media print{{body{{background:none}}.page{{margin:0}}}}
.ph{{text-align:center;margin-bottom:5mm}}
.hr{{display:block;font:500 8.5pt 'Alegreya Sans';letter-spacing:.32em;text-transform:uppercase;color:var(--dim)}}
.wm{{display:block;font:400 30pt/1 'Pirata One';color:var(--ox);margin-top:1mm}}
.orn{{display:flex;align-items:center;justify-content:center;gap:3mm;color:var(--brass);font-size:7pt;margin-top:2mm}}
.orn i{{display:block;width:22mm;height:.6pt;background:linear-gradient(90deg,transparent,var(--brass))}}
.orn i:last-child{{background:linear-gradient(90deg,var(--brass),transparent)}}
main{{flex:1;min-height:0;overflow:hidden}}
.fit{{display:flex;flex-direction:column}}
section{{margin-bottom:4.2mm}}
h2{{display:flex;align-items:center;gap:4mm;font:700 15pt/1.1 'Alegreya';color:var(--ox);margin:0 0 2.2mm;font-variant:small-caps;letter-spacing:.04em}}
h2::after{{content:"";flex:1;height:.6pt;background:linear-gradient(90deg,var(--line),transparent)}}
h2.sub{{font-size:12.5pt;color:var(--brass);justify-content:center;margin-top:3mm}}
h2.sub::before{{content:"";flex:1;height:.6pt;background:linear-gradient(90deg,transparent,var(--line))}}
ul{{list-style:none}}
li{{display:flex;align-items:baseline;gap:2.4mm;padding:1.25mm 0;border-bottom:.4pt dotted #dccbab;break-inside:avoid}}
li:last-child{{border-bottom:0}}
.n{{flex:0 0 9mm;font:700 10pt 'Alegreya Sans';color:var(--brass);font-variant-numeric:tabular-nums}}
.t{{flex:0 1 auto;font-size:11.2pt;line-height:1.25}}
.t b{{font-weight:700}}
.x{{color:var(--ink)}}
sup{{font:500 6.2pt 'Alegreya Sans';color:var(--dim);margin-left:.5mm;vertical-align:4.2pt;letter-spacing:.02em}}
.d{{display:block;font:italic 9.6pt/1.25 'Alegreya';color:var(--dim);margin-top:.3mm}}
.dots{{flex:1 1 4mm;min-width:4mm;border-bottom:.6pt dotted #c4ab7e;transform:translateY(-1mm)}}
.pp{{flex:0 0 auto;display:flex;align-items:baseline;gap:2mm;white-space:nowrap}}
.v{{font:400 9pt 'Alegreya Sans';color:var(--dim);min-width:9mm;text-align:right}}
.p{{font:700 11.2pt 'Alegreya';min-width:15mm;text-align:right;font-variant-numeric:tabular-nums}}
li.two .pp+.pp{{margin-left:3mm;padding-left:3mm;border-left:.5pt solid var(--line)}}
.n2{{font:700 8.6pt 'Alegreya Sans';color:var(--brass)}}
.dense li{{padding:.85mm 0}}
.dense .t,.dense .p{{font-size:10.4pt}}
.dense section{{margin-bottom:3mm}}
.season{{text-align:center;font:400 27pt/1.1 'Pirata One';color:var(--ox);margin:2mm 0 3mm}}
.lead{{text-align:center;font:italic 11pt 'Alegreya';color:var(--dim);margin-bottom:5mm}}
.lead b{{font-style:normal;color:var(--ink)}}
.seasonal section:first-of-type li{{padding:2.4mm 0}}
.seasonal section:first-of-type .t{{font-size:12pt}}
.close{{margin-top:auto;text-align:center;font:italic 12pt 'Alegreya';color:var(--ox);padding-top:3mm}}
.legend{{margin-top:auto;font:400 7.2pt/1.4 'Alegreya Sans';color:var(--dim);border-top:.5pt solid var(--line);padding-top:2.5mm}}
.legend p+p{{margin-top:1mm}}
.pf{{display:flex;align-items:center;gap:4mm;border-top:.5pt solid var(--line);padding-top:2.6mm;margin-top:3mm}}
.pf .qr svg{{display:block;width:24mm;height:24mm}}
.ft{{flex:1;font:400 7pt/1.35 'Alegreya Sans';color:var(--dim)}}
.ft b{{display:block;color:var(--ox);font:700 10.5pt/1.2 'Alegreya'}}
.fl{{margin:1.2mm 0 1.4mm;font:700 11.5pt/1.45 'Alegreya Sans','Segoe UI','Nirmala UI','Microsoft YaHei','Malgun Gothic',sans-serif;color:var(--ink)}}
.fl bdi{{white-space:nowrap}}
.fn{{font-size:6.6pt}}
.pn{{font:400 14pt 'Pirata One';color:var(--brass)}}
.cover{{padding:16mm 18mm 13mm}}
.cv{{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center}}
.cv .hr{{margin-top:12mm;font-size:10pt}}
.wm.big{{font-size:60pt;margin-top:3mm}}
.since{{font:italic 12pt 'Alegreya';color:var(--dim);margin-top:2mm}}
.cv .orn{{margin:6mm 0 4mm;font-size:9pt}}
.cv .orn i{{width:40mm}}
.title{{font:700 22pt 'Alegreya';font-variant:small-caps;letter-spacing:.2em;color:var(--ink)}}
.qrbox{{display:flex;align-items:center;gap:9mm;margin-top:13mm;padding:7mm 8mm;border:.6pt solid var(--line);border-radius:2mm;background:#faf3e4;text-align:left}}
.qrbox .qr svg{{display:block;width:44mm;height:44mm}}
.qh{{font:700 15pt 'Alegreya';color:var(--ox)}}
.qs{{font:italic 10.5pt 'Alegreya';color:var(--dim);margin:1mm 0 3.5mm}}
.langs{{display:flex;flex-wrap:wrap;gap:1.3mm 2mm;max-width:88mm}}
.langs span{{font:500 9pt/1 'Alegreya Sans','Segoe UI','Nirmala UI','Microsoft YaHei','Malgun Gothic',sans-serif;padding:1.3mm 2.2mm;border:.5pt solid var(--line);border-radius:1mm;background:#fffdf8}}
.url{{font:500 8.5pt 'Alegreya Sans';color:var(--brass);margin-top:3.5mm;letter-spacing:.03em}}
.kitchen{{margin-top:12mm;font:italic 12pt 'Alegreya';color:var(--ox)}}
.cv .legend{{text-align:left;width:100%}}
'''


# Jede Seite so groß setzen, wie sie gerade noch passt (zwischen 0,8 und 1,4); danach füllt .fit die Höhe, damit Schlusszeile und Legende unten stehen.
FIT = """document.fonts.ready.then(function(){document.querySelectorAll('main').forEach(function(m){var f=m.firstChild,z=1.4;
f.style.zoom=z;while(z>.8&&f.getBoundingClientRect().height>m.clientHeight-2){z-=.01;f.style.zoom=z}
f.style.minHeight=(m.clientHeight/z-1)+'px';f.dataset.z=z.toFixed(2)})})"""

def build():
    pages = [page(p, i + 1) for i, p in enumerate(PAGES)]
    doc = f'<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Sichelschmiede · Speisekarte A4</title><style>{CSS}</style></head><body>{"".join(pages)}<script>{FIT}</script></body></html>'
    (HERE / 'speisekarte-a4.html').write_text(doc, encoding='utf-8')


if __name__ == '__main__':
    build()
